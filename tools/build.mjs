#!/usr/bin/env node
// ===========================================================================
// 君禾診所 Harmonia Clinic — 網站產生器
//
//   npm run build
//
// 做的事：
//   1. 讀 content/articles/*.md，解析文章資訊
//   2. 比對內容 hash：內容有改 → 自動把「最後更新日」換成今天
//   3. 依「最新在前」重新排序
//   4. 產生 dist/ 底下所有 HTML（首頁卡片是實體 HTML，不靠 JavaScript）
//   5. 複製 assets、產生 config.js / sitemap.xml / robots.txt / 404.html
// ===========================================================================

import { readdir, readFile, writeFile, mkdir, rm, cp, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { site, supabase } from '../site.config.mjs';
import { page, BASE } from '../src/layout.mjs';
import { markdownToHtml, markdownToText } from './markdown.mjs';
import { homePage } from '../src/pages/home.mjs';
import { servicesPage } from '../src/pages/services.mjs';
import { regenerationPage } from '../src/pages/regeneration.mjs';
import { featuresPage } from '../src/pages/features.mjs';
import { doctorsPage } from '../src/pages/doctors.mjs';
import { articlesPage } from '../src/pages/articles.mjs';
import { locationPage } from '../src/pages/location.mjs';
import { noticePage } from '../src/pages/notice.mjs';
import { articlePage } from '../src/pages/article.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ARTICLE_DIR = path.join(ROOT, 'content', 'articles');
const DATE_STATE = path.join(ROOT, 'content', 'article-dates.json');
const PAGE_STATE = path.join(ROOT, 'content', 'page-dates.json');

const PLACEHOLDER_HERO = '/assets/img/placeholder-hero.svg';

const warnings = [];
const ok = (m) => console.log('  \x1b[32m✓\x1b[0m ' + m);
const warn = (m) => { warnings.push(m); console.log('  \x1b[33m!\x1b[0m ' + m); };

/** 今天的日期（依執行機器的當地時區） */
function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const exists = (p) => access(p).then(() => true, () => false);

/* ---------------------------------------------------------------------------
   Front matter 解析（YAML 子集：key: value）
--------------------------------------------------------------------------- */
function parseFrontMatter(raw) {
  const m = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };

  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const kv = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

/**
 * 把「一分鐘重點」那一節整個包進 <div class="article-summary">，讓它在版面上
 * 跟其他章節區分開來（左側細線 + 字級略大，見 style.css）。
 *
 * 為什麼要包：那一節的 h2 跟「一、二、三」各章長得一模一樣，讀者掃過去時
 * 看起來就像第 0 章，看不出它是全篇的摘要。
 *
 * 寫「## 一分鐘重點」就自動生效，不必在文章裡加任何標記。
 * 「總結摘要」是舊的寫法，一併相容，不用回頭改舊文章。
 *
 * 只包住緊接在標題後面的「連續段落」，遇到引言框、清單、表格就停——
 * 不能一路包到下一個 h2，否則摘要後面那些補充說明（例如延伸閱讀的引言框）
 * 會被一起放大，看起來也變成摘要的一部分。
 */
function wrapSummary(html) {
  return html.replace(
    /(<h2>(?:一分鐘重點|總結摘要)<\/h2>\n)((?:<p>(?:(?!<\/p>)[\s\S])*<\/p>\n)*)/,
    '<div class="article-summary">$1$2</div>\n',
  );
}

/**
 * 文章裡的摺疊區（規則見 CLAUDE.md 第十二節）。
 *
 * 只認兩個固定標題，文章裡不用加任何標記：
 *   「## 常見問題」       標題保留在外面，底下每一題（### 問題＋答案）各自摺疊
 *   「## 研究細節與限制」  整節摺起來，連標題一起放進可點開的那一列
 *
 * 摺疊範圍到下一個 ## 標題為止；遇到免責聲明「本篇為衛教資訊……」或 --- 分隔線也會停。
 * 免責聲明沒有自己的標題，緊接在研究細節與限制後面，不能被一起摺進去。
 *
 * 用瀏覽器內建的 <details>：不需要任何程式就能開合，鍵盤操作、Google 收錄、
 * 頁內搜尋（Chrome 會自動展開找到的那一題）都照常運作。列印時由 site.js 全部展開。
 *
 * 只套用在發佈日 ≥ FOLD_SINCE 的文章。在這之前發佈的文章維持原樣（2026-11-26 決定）。
 */
const FOLD_SINCE = '2026-11-26';
const FOLD_END = '(?=<h2[ >]|<p>本篇為衛教資訊|<hr|$)';

const foldBox = (summary, inner, extra = '') =>
  `<details class="fold${extra}">\n<summary>${summary}</summary>\n<div class="fold-body">\n${inner}</div>\n</details>\n`;

function foldSections(html) {
  // 常見問題：一題一摺。標題前的引言（若有）留在外面。
  html = html.replace(new RegExp(`(<h2>常見問題</h2>\\n)([\\s\\S]*?)${FOLD_END}`), (_, head, inner) =>
    head + inner.replace(/<h3>([\s\S]*?)<\/h3>\n([\s\S]*?)(?=<h3>|$)/g,
      (__, q, answer) => foldBox(`<h3>${q}</h3>`, answer)));

  // 研究細節與限制：整節一摺
  html = html.replace(new RegExp(`<h2>(研究細節與限制)</h2>\\n([\\s\\S]*?)${FOLD_END}`), (_, title, inner) =>
    foldBox(`<h2>${title}</h2>`, inner, ' fold--section'));

  return html;
}

/* ---------------------------------------------------------------------------
   讀文章 + 判斷更新日期
--------------------------------------------------------------------------- */
async function loadArticles() {
  let files = [];
  if (await exists(ARTICLE_DIR)) {
    files = (await readdir(ARTICLE_DIR)).filter((f) => f.endsWith('.md')).sort();
  }

  // 讀上一次建置的狀態（用來偵測文章內容有沒有變）
  let state = {};
  if (await exists(DATE_STATE)) {
    try { state = JSON.parse(await readFile(DATE_STATE, 'utf8')); }
    catch { warn('content/article-dates.json 讀不動，這次重新建立'); }
  }

  const now = today();
  const nextState = {};
  const articles = [];

  for (const file of files) {
    const raw = await readFile(path.join(ARTICLE_DIR, file), 'utf8');
    const { data, body } = parseFrontMatter(raw);

    const slug = data.slug || file.replace(/\.md$/, '');
    if (!data.title) { warn(`${file} 沒有 title，已跳過`); continue; }
    if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      warn(`${file} 的 date 格式要是 YYYY-MM-DD，已跳過`); continue;
    }

    // 內容 hash：標題、作者、圖片、內文任何一項變動都算「更新」
    const hash = createHash('sha1')
      .update([data.title, data.author, data.tag, data.hero, data.excerpt, body].join('\0'))
      .digest('hex')
      .slice(0, 16);

    const prev = state[slug];
    let updated;
    if (data.updated && /^\d{4}-\d{2}-\d{2}$/.test(data.updated)) {
      updated = data.updated;                       // 手動指定，最優先
    } else if (!prev) {
      updated = data.date;                          // 全新文章：更新日 = 發佈日
    } else if (prev.hash !== hash) {
      updated = now;                                // 內容有改：自動換成今天
      ok(`偵測到「${data.title}」內容變更 → 最後更新日 ${now}`);
    } else {
      updated = prev.updated || data.date;          // 沒改：沿用
    }

    // added＝這篇「第一次出現在網站上」的時間戳記，只在初次建置時寫入，之後不再變動。
    // 用途是同一天發佈的文章要決定先後：後放上來的排前面。
    // 舊資料沒有這欄，就用它的發佈日補上（當天零時），排在當天新加入的前面。
    const added = prev?.added || (prev ? `${prev.date}T00:00:00.000Z` : new Date().toISOString());
    nextState[slug] = { hash, date: data.date, updated, added };

    // HERO 圖片：檔案不在就退回預設圖，不讓版面破掉
    // 文章頁最上方的大圖。沒指定 hero 就留空，article.mjs 那邊整塊不輸出——
    // 以前是塞一張綠色佔位圖，但那塊圖不帶任何資訊，只是把正文往下推半個螢幕。
    // 列表卡片另外有 cardImage 撐著（見下方），不會因此變空白。
    let hero = data.hero || '';
    if (hero && !(await exists(path.join(ROOT, hero.replace(/^\//, ''))))) {
      warn(`找不到圖片 ${hero}（${file}），這篇的文章頁就不放大圖了`);
      hero = '';
    }

    // 內文的第一張點陣圖，下面的 cover 與 cardImage 都會用到。
    const inlineImg = body.match(/!\[[^\]]*\]\((\/assets\/[^)\s]+\.(?:jpg|jpeg|png|webp))\)/i);

    // 分享縮圖與結構化資料用的圖，跟版面上的 HERO 分開處理：
    // Google 的文章結構化資料、LINE 與 Facebook 的預覽縮圖都不吃 SVG，
    // 所以佔位圖（.svg）不能拿來當 cover。
    // 順序：hero → front matter 的 card → 內文第一張圖 → 品牌橫幅。
    // card 排在內文圖之前：那是作者特地挑來代表這篇的圖，拿去當分享縮圖最合適。
    let cover = hero && !hero.endsWith('.svg') ? hero : '';
    if (!cover && data.card) cover = data.card;
    if (!cover && inlineImg) cover = inlineImg[1];
    if (!cover) cover = site.hero.image;

    // 文章列表卡片上的縮圖。沒有指定 hero 的文章，卡片本來一律是綠色佔位圖，
    // 三張排在一起就都長一樣、認不出誰是誰。
    // 順序：front matter 的 card → hero → 內文第一張圖。
    // card 是專門給卡片用的，跟版面上的 HERO 分開，這樣可以只換卡片而不動文章頁頂端。
    // 三者都沒有就留空，由 postCard() 換成卡片專用的佔位圖。
    // 這裡刻意不退到品牌橫幅（logo-horizontal.jpg）：那是 1200x481 的長條 logo，
    // 塞進 16:9 的卡片會被裁掉兩邊，比佔位圖還難看。
    let cardImage = data.card || '';
    if (cardImage && !(await exists(path.join(ROOT, cardImage.replace(/^\//, ''))))) {
      warn(`找不到卡片圖 ${cardImage}（${file}），改用其他圖代替`);
      cardImage = '';
    }
    if (!cardImage) {
      cardImage = hero && !hero.endsWith('.svg') ? hero
        : (inlineImg ? inlineImg[1] : '');
    }

    // 限時活動公告（例如開幕茶會）。放在 front matter，不是寫在內文裡，
    // 這樣要撤掉只要刪掉這幾行，不必在文章中間找一段程式碼。
    // eventDate 過了就自動不再輸出——但這個站是靜態的，只有 push 時才重建，
    // 所以活動過後如果一直沒有更新網站，公告會留著，還是要記得回來刪。
    let event = null;
    if (data.eventTitle && data.eventDate) {
      if (data.eventDate >= now) {
        event = {
          title: data.eventTitle,
          date: data.eventDate,
          time: data.eventTime || '',
          place: data.eventPlace || '',
          note: data.eventNote || '',
          href: data.eventHref || '',
        };
      } else {
        warn(`「${data.eventTitle}」已過期（${data.eventDate}），公告不再顯示，可以把 front matter 的 event 欄位刪掉了`);
      }
    }

    // 文章若有「## 常見問題」區塊，把底下每個 ### 問題與其答案抽出來，
    // 交給 article.mjs 產生 FAQPage 結構化資料。
    // 文字直接取自內文，不另外改寫——Google 規定標記裡的答案必須與頁面上
    // 看到的一致，而且醫療內容的但書一個字都不能少。
    const faq = [];
    const faqBlock = body.match(/\n## 常見問題\s*\n([\s\S]*?)(?=\n## |$)/);
    if (faqBlock) {
      for (const m of faqBlock[1].matchAll(/###\s+(.+?)\s*\n+([\s\S]*?)(?=\n###\s|$)/g)) {
        const answer = m[2].trim().replace(/\s*\n\s*/g, ' ');
        if (m[1].trim() && answer) faq.push({ q: m[1].trim(), a: markdownToText(answer) });
      }
    }

    const text = markdownToText(body);
    articles.push({
      slug,
      title: data.title,
      author: data.author || `${site.nameZh}醫療團隊`,
      authorRole: data.authorRole || '',
      tag: data.tag || '',
      date: data.date,
      updated,
      hero,
      cover,
      cardImage,
      event,
      added,
      faq,
      heroAlt: data.heroAlt || data.title,
      heroCaption: data.heroCaption || '',
      excerpt: data.excerpt || (text.length > 96 ? text.slice(0, 96) + '…' : text),
      html: data.date >= FOLD_SINCE
        ? foldSections(wrapSummary(markdownToHtml(body)))
        : wrapSummary(markdownToHtml(body)),
    });
  }

  // 排序一律看「發佈日」（front matter 的 date），新的在前。
  // 最後更新日（updated）只負責顯示那行「更新 YYYY.MM.DD」，不參與排序——
  // 舊文章補個錯字就跳回第一位，讀者會以為有新文章，回頭看又是看過的舊文。
  // 同一天發佈的文章以 slug 排，結果才穩定、不會每次建置就換位置。
  articles.sort((a, b) =>
    b.date.localeCompare(a.date)                 // 發佈日新的在前
    || (b.added || '').localeCompare(a.added || '')  // 同一天：後放上網站的在前
    || a.slug.localeCompare(b.slug));            // 再同就用 slug，確保結果穩定

  await writeFile(DATE_STATE, JSON.stringify(nextState, null, 2) + '\n');
  return articles;
}

/* ---------------------------------------------------------------------------
   輸出
--------------------------------------------------------------------------- */
async function emit(relPath, html) {
  const full = path.join(DIST, relPath, 'index.html');
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, html);
}

async function build() {
  console.log(`\n\x1b[36m建置 ${site.nameZh} ${site.nameEn}\x1b[0m${BASE ? `（base path: ${BASE}）` : ''}\n`);

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const articles = await loadArticles();
  ok(`讀到 ${articles.length} 篇文章`);

  // 首頁 HERO 照片還沒放上去的話，先用預設圖，版面不會壞
  if (!(await exists(path.join(ROOT, site.hero.image.replace(/^\//, ''))))) {
    warn(`首頁 HERO 照片 ${site.hero.image} 還沒放，先用預設圖代替`);
    site.hero.image = PLACEHOLDER_HERO;
  }

  // --- 固定頁 ---
  // 每頁記一個「最後更新日」，機制跟文章一樣：拿內容算雜湊，跟上次比對，
  // 有變才把日期換成今天。sitemap 的 <lastmod> 就用這個日期。
  //
  // 為什麼不直接用建置當天的日期：那樣每次 build 全站都會宣稱「今天更新」，
  // Google 看到一個每天全站都在變的 sitemap，反而會不信任 lastmod 而整個忽略。
  //
  // 為什麼渲染兩次：/regeneration/ 的署名列上要印出這個日期，
  // 但日期又來自內容的雜湊。所以先用空日期渲染一次純粹拿去算雜湊
  // （日期本身不列入比對，否則會自己追自己的尾巴），得到日期後再渲染正式版。
  let pageState = {};
  if (await exists(PAGE_STATE)) {
    try { pageState = JSON.parse(await readFile(PAGE_STATE, 'utf8')); }
    catch { warn('content/page-dates.json 讀不動，這次重新建立'); }
  }
  const nextPageState = {};
  const pageUpdated = {};

  // 雜湊只看「這一頁自己的內容」：<main> 裡的正文，加上標題與摘要。
  // 頁首、頁尾、<head> 裡全站共用的部分不算——否則改一次選單或頁尾，
  // 八個固定頁會同時被記成「今天更新」，再生注射頁上印的最後更新日也會跟著跳，
  // 但那頁的醫療內容其實沒有動（2026-10-11 加文字大小按鈕時就發生過）。
  const ownContent = (html) => {
    const main = html.match(/<main[\s\S]*<\/main>/);
    if (!main) return html;                          // 找不到 <main> 就退回整頁，寧可多報不要漏報
    const title = html.match(/<title>[\s\S]*?<\/title>/);
    const desc = html.match(/<meta name="description"[^>]*>/);
    return [title && title[0], desc && desc[0], main[0]].join('\n');
  };

  const emitPage = async (slug, render) => {
    const probe = ownContent(render(''));
    const hash = createHash('sha1').update(probe).digest('hex').slice(0, 16);
    const prev = pageState[slug];
    const updated = prev && prev.hash === hash ? prev.updated : today();
    nextPageState[slug] = { hash, updated };
    pageUpdated[slug] = updated;
    await emit(slug === '/' ? '.' : slug, render(updated));
  };

  await emitPage('/', () => page(homePage(articles)));
  await emitPage('services', () => page(servicesPage()));
  await emitPage('regeneration', (u) => page(regenerationPage(u)));
  await emitPage('features', () => page(featuresPage()));
  await emitPage('doctors', () => page(doctorsPage()));
  await emitPage('articles', () => page(articlesPage(articles)));
  await emitPage('location', () => page(locationPage()));
  await emitPage('notice', () => page(noticePage()));
  await writeFile(PAGE_STATE, JSON.stringify(nextPageState, null, 2) + '\n');
  ok('首頁、治療項目、自體骨髓及 PRP 再生注射、本院特色、醫師介紹、衛教文章、地理位置、就醫須知');

  // --- 文章頁：每篇一個獨立網址 /<slug>/ ---
  for (let i = 0; i < articles.length; i++) {
    const a = articles[i];
    await emit(a.slug, page(articlePage(a, { prev: articles[i + 1], next: articles[i - 1] })));
  }
  if (articles.length) ok(`文章頁 ${articles.length} 個（/${articles[0].slug}/ …）`);

  // --- 靜態資源 ---
  await cp(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  ok('複製 assets/');

  // 獨立頁面：content/standalone/*.html 原封不動輸出成 /<檔名>/。
  // 用在自帶完整版型的一次性頁面（例如活動邀請函）——那種頁面有自己的
  // <head>、字型與 class 名稱，套進站上的版型會跟既有樣式打架。
  // 不進 sitemap：這類頁面多半是暫時的，收錄之後再刪掉會變成死連結。
  // 要下架就直接刪掉 content/standalone/ 裡的檔案，重新建置即可。
  const standaloneDir = path.join(ROOT, 'content', 'standalone');
  if (await exists(standaloneDir)) {
    const files = (await readdir(standaloneDir)).filter((f) => f.endsWith('.html'));
    for (const f of files) {
      const slug = f.replace(/\.html$/, '');
      await emit(slug, await readFile(path.join(standaloneDir, f), 'utf8'));
    }
    if (files.length) ok(`獨立頁面 ${files.length} 個（/${files[0].replace(/\.html$/, '')}/ …）`);
  }

  // --- 前端設定檔（Supabase 計數器） ---
  await writeFile(
    path.join(DIST, 'assets', 'js', 'config.js'),
    `/* 由 tools/build.mjs 自動產生，請勿手動修改；要改請改 site.config.mjs */\n` +
    `window.HARMONIA_CONFIG = ${JSON.stringify({
      supabaseUrl: supabase.url || '',
      supabaseAnonKey: supabase.anonKey || '',
    }, null, 2)};\n`
  );
  if (supabase.url && supabase.anonKey) ok('瀏覽計數器：已設定 Supabase');
  else warn('瀏覽計數器：site.config.mjs 尚未填 Supabase 設定，數字暫時不顯示');

  // --- 404 ---
  await writeFile(path.join(DIST, '404.html'), page({
    title: '找不到頁面',
    description: '這個網址不存在。',
    active: '',
    canonical: '/404.html',
    slug: '404',
    body: `<section class="section"><div class="wrap measure" style="text-align:center">
  <span class="eyebrow">404</span>
  <h1 class="section-title">這個頁面不在這裡</h1>
  <p class="section-lead" style="margin-inline:auto">網址可能打錯了，或這篇內容已經搬家。</p>
  <div class="btn-row" style="justify-content:center">
    <a class="btn btn--primary" href="${BASE}/">回首頁</a>
    <a class="btn btn--ghost" href="${BASE}/articles/">看衛教文章</a>
  </div>
</div></section>`,
  }));

  // --- sitemap / robots / .nojekyll ---
  const urls = [
    { loc: '/', pri: '1.0', lastmod: pageUpdated['/'] },
    { loc: '/services/', pri: '0.8', lastmod: pageUpdated['services'] },
    { loc: '/regeneration/', pri: '0.8', lastmod: pageUpdated['regeneration'] },
    { loc: '/features/', pri: '0.8', lastmod: pageUpdated['features'] },
    { loc: '/doctors/', pri: '0.8', lastmod: pageUpdated['doctors'] },
    { loc: '/articles/', pri: '0.8', lastmod: pageUpdated['articles'] },
    { loc: '/location/', pri: '0.7', lastmod: pageUpdated['location'] },
    { loc: '/notice/', pri: '0.6', lastmod: pageUpdated['notice'] },
    ...articles.map((a) => ({ loc: `/${a.slug}/`, pri: '0.6', lastmod: a.updated })),
  ];
  await writeFile(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${site.url}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.pri}</priority></url>`).join('\n') +
    `\n</urlset>\n`);
  await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

  // --- llms.txt ---
  // 給 AI 搜尋引擎（ChatGPT、Perplexity 等）讀的純文字摘要。網頁有選單、樣式、
  // 程式碼，AI 要自己拆解容易讀漏；這個檔案等於主動遞過去的一張小抄。
  // 還不是正式標準，但成本極低。內容全部來自 site.config.mjs 與文章清單。
  const hoursLine = site.hours.map((h) => `${h.day} ${h.time}`).join('；');
  const navPages = site.nav.filter((n) => n.href !== '/' && n.href !== '/articles/');
  await writeFile(path.join(DIST, 'llms.txt'),
    `# ${site.nameZh} ${site.nameEn}\n\n` +
    `> ${site.seo.clinicDescription}\n` +
    `> 地址：${site.contact.address}｜電話：${site.contact.phone}\n` +
    `> 看診時間：${hoursLine}\n` +
    `> 掛號：現場、電話、LINE（${site.contact.lineId}）或線上掛號 ${site.contact.bookingUrl}\n\n` +
    `## 主要頁面\n` +
    navPages.map((n) => `- [${n.label}](${site.url}${n.href})`).join('\n') + `\n- [就醫須知](${site.url}/notice/)` + '\n\n' +
    `## 衛教文章\n` +
    articles.map((a) => `- [${a.title}](${site.url}/${a.slug}/)：${a.excerpt}`).join('\n') + '\n\n' +
    `## 說明\n` +
    `本站內容為一般健康資訊，無法取代醫師的診察、診斷與治療建議。\n` +
    `是否適用某項檢查或治療，須由醫師當面評估後決定。\n`);
  await writeFile(path.join(DIST, '.nojekyll'), '');
  ok('sitemap.xml / robots.txt / llms.txt / 404.html');

  console.log(`\n\x1b[32m完成\x1b[0m → dist/${warnings.length ? `\x1b[33m（${warnings.length} 個提醒，見上方 !）\x1b[0m` : ''}\n`);
}

build().catch((e) => { console.error('\n建置失敗：', e); process.exit(1); });
