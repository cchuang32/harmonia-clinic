import { site } from '../site.config.mjs';

/* 頁尾社群圖示。刻意寫在這裡而不是從 components.mjs 匯入：
   components.mjs 已經 import 本檔的 url/esc，反向再匯入會變成互相依賴。 */
const footerIcons = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h3.5l1.8 4.5-2.2 1.4a12 12 0 0 0 5.5 5.5l1.4-2.2L19.5 14V17a2 2 0 0 1-2.2 2A15.8 15.8 0 0 1 3 5.2 2 2 0 0 1 5 3Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  booking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="m9 15.5 2 2 4-4"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z"/></svg>',
  line: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="line-mark"><rect width="24" height="24" fill="#000"/><path d="M12 3.4c-5 0-9 3.1-9 7 0 3.5 3.2 6.4 7.5 7 .3.1.7.2.8.5.1.2.1.5 0 .8l-.2 1.4c0 .4.3.8.9.5 3.1-1.6 5.5-3.4 7.2-5.2 1.3-1.4 1.8-2.8 1.8-4.5 0-3.9-4-7-9-7Z" fill="#fff"/><text x="12" y="12.8" text-anchor="middle" font-size="6.8" font-weight="700" fill="#000" font-family="system-ui, -apple-system, Helvetica, Arial, sans-serif">LINE</text></mask></defs><rect width="24" height="24" fill="currentColor" mask="url(#line-mark)"/></svg>',
};

// 部署到子目錄時（例如 GitHub Pages 專案站台 /repo-name/）用 BASE_PATH 前綴。
// Cloudflare Pages 是根目錄，留空即可。
export const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');

/** 內部連結一律經過這裡，才能同時支援根目錄與子目錄部署 */
export const url = (p) => (p.startsWith('/') ? BASE + p : p);

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * 手機底部的快捷列（寬度 640px 以下才出現，見 style.css 的 .quickbar）。
 * 文章很長，讀到一半想掛號不必滑到頁尾。首頁第一個畫面已經有同樣的按鈕，所以不放。
 */
function quickbar(slug) {
  if (!slug || slug === 'home') return '';
  const c = site.contact;
  return `<nav class="quickbar" aria-label="快速聯絡">
  <a href="${esc(c.phoneHref)}">${footerIcons.phone}<span>電話掛號</span></a>
  <a href="${esc(c.bookingUrl)}" target="_blank" rel="noopener">${footerIcons.booking}<span>線上掛號</span></a>
  <a href="${url('/notice/')}#hours">${footerIcons.clock}<span>看診時間</span></a>
  <a href="${esc(c.googleMapsUrl)}" target="_blank" rel="noopener">${footerIcons.pin}<span>導航</span></a>
</nav>
`;
}

/** 2026-08-02 → 2026 年 8 月 2 日 */
export function formatDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${y} 年 ${m} 月 ${d} 日`;
}

function navHtml(active) {
  return site.nav.map((n) => {
    const on = n.href === active ? ' class="is-active" aria-current="page"' : '';
    return `<li><a href="${url(n.href)}"${on}>${esc(n.label)}</a></li>`;
  }).join('');
}

/**
 * 診所的結構化資料（JSON-LD）。
 *
 * 這段不會顯示在網頁上，是寫在原始碼裡給 Google 看的：診所名稱、地址、
 * 電話、看診時間與科別。Google 靠它判斷「這是新竹縣湖口鄉的一間診所」，
 * 是地區搜尋（例如「湖口 診所」）最重要的一塊。
 *
 * 資料全部來自 site.config.mjs，改那邊這裡就會跟著變，不用動這個函式。
 */
// 實體的固定身分編號。所有頁面都指向同一組編號，Google 才知道各頁講的是
// 同一間診所、同一位醫師，而不是名字剛好一樣的別人。
export const CLINIC_ID = `${site.url}/#clinic`;
export const PHYSICIAN_ID = `${site.url}/doctors/#physician`;

/** 把任意 JSON-LD 物件包成 <script> 標籤 */
export const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

/**
 * 麵包屑的結構化資料。
 * @param {Array<{name:string, path?:string}>} items 由外而內，最後一項是本頁
 */
export function breadcrumbSchema(items) {
  return jsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      ...(it.path ? { item: site.url + url(it.path) } : {}),
    })),
  });
}

function clinicSchema() {
  const s = site.seo || {};
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': CLINIC_ID,
    name: site.nameZh,
    alternateName: site.nameEn,
    description: s.clinicDescription || site.tagline,
    url: site.url + '/',
    image: site.url + url(site.hero.image),
    logo: {
      '@type': 'ImageObject',
      url: site.url + url('/assets/img/logo-horizontal.jpg'),
    },
    telephone: site.contact.phoneHref.replace('tel:', ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.streetAddress,
      addressLocality: s.addressLocality,
      addressRegion: s.addressRegion,
      postalCode: s.postalCode,
      addressCountry: 'TW',
    },
    hasMap: site.contact.googleMapsUrl,
    geo: { '@type': 'GeoCoordinates', latitude: site.contact.geo.lat, longitude: site.contact.geo.lng },
    // schema.org 規定的代號：基層照護（指照護層級，非家醫專科）、麻醉、肌肉骨骼
    medicalSpecialty: ['PrimaryCare', 'Anesthesia', 'Musculoskeletal'],
    // 診所與醫師互相指認，這是「實體化」最關鍵的一行
    employee: { '@id': PHYSICIAN_ID },
    openingHoursSpecification: (s.openingHours || []).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
  };
  if (s.areaServed && s.areaServed.length) {
    data.areaServed = s.areaServed.map((n) => ({ '@type': 'AdministrativeArea', name: n }));
  }
  // sameAs：診所在其他平台的正式頁面（Google 商家、FB、IG⋯）。
  // 填在 site.config.mjs 的 seo.sameAs，留空就不輸出。
  if (s.sameAs && s.sameAs.length) data.sameAs = s.sameAs;
  return jsonLd(data);
}

/**
 * 產生完整 HTML 頁面
 * @param {object} o
 * @param {string} o.title      <title> 用
 * @param {boolean} [o.titleArea] 固定頁設 true：標題在診所名前加上 seo.pageTitleArea（例如「新竹湖口」）
 * @param {string} o.description meta description
 * @param {string} o.active     目前頁籤 href
 * @param {string} o.body       頁面主體 HTML
 * @param {string} [o.canonical] 本頁路徑，例如 /articles/
 * @param {string} [o.ogImage]  分享縮圖路徑
 * @param {Array}  [o.breadcrumb] 麵包屑，例如 [{name:'首頁',path:'/'},{name:'衛教文章'}]
 * @param {string} [o.headExtra] 額外塞進 <head> 的內容
 * @param {string} [o.bodyClass]
 */
export function page(o) {
  const title = o.title
    ? `${esc(o.title)}｜${o.titleArea && site.seo.pageTitleArea ? `${esc(site.seo.pageTitleArea)} ` : ''}${esc(site.nameZh)} ${esc(site.nameEn)}`
    : `${esc(site.nameZh)} ${esc(site.nameEn)}${site.seo.homeTitleSuffix ? `｜${esc(site.seo.homeTitleSuffix)}` : ''}`;
  const canonical = site.url + (o.canonical || '/');
  const ogImage = site.url + url(o.ogImage || site.hero.image);

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(o.description || site.tagline)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${o.canonical && o.canonical !== '/' ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(site.nameZh)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(o.description || site.tagline)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#9cab80">
<link rel="icon" href="${url('/assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700&display=swap">
<link rel="stylesheet" href="${url('/assets/css/style.css')}">
<script>try{var f=localStorage.getItem('harmonia-fs');if(f==='1'||f==='2')document.documentElement.setAttribute('data-fs',f)}catch(e){}</script>
${clinicSchema()}
${o.breadcrumb ? breadcrumbSchema(o.breadcrumb) : ''}
${o.headExtra || ''}
</head>
<body${o.bodyClass ? ` class="${o.bodyClass}"` : ''} data-page-slug="${esc(o.slug || 'home')}">
<a class="skip-link" href="#main">跳到主要內容</a>

<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${url('/')}">
      <span class="brand-mark" aria-hidden="true"></span>
      <span class="brand-text">
        <span class="brand-zh">${esc(site.nameZh)}</span>
        <span class="brand-en">${esc(site.nameEn)}</span>
      </span>
    </a>

    <div class="fs-control" role="group" aria-label="文字大小">
      <button class="fs-btn" type="button" data-fs-step="-1" aria-label="縮小文字">A<span aria-hidden="true">−</span></button>
      <button class="fs-btn fs-btn--up" type="button" data-fs-step="1" aria-label="放大文字">A<span aria-hidden="true">+</span></button>
    </div>

    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="開啟選單">
      <span class="nav-toggle-bar" aria-hidden="true"></span>
      <span class="nav-toggle-bar" aria-hidden="true"></span>
      <span class="nav-toggle-bar" aria-hidden="true"></span>
    </button>

    <nav id="site-nav" class="site-nav" aria-label="主選單">
      <ul>${navHtml(o.active)}</ul>
    </nav>
  </div>
</header>

<main id="main">
${o.body}
</main>

<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-col">
      <p class="footer-brand">${esc(site.nameZh)}<span>${esc(site.nameEn)}</span></p>
      <p class="footer-tagline">${esc(site.tagline)}</p>
    </div>
    <div class="footer-col">
      <h2 class="footer-title">聯絡我們</h2>
      <p><a href="${esc(site.contact.phoneHref)}">${esc(site.contact.phone)}</a></p>
      <p>LINE：${esc(site.contact.lineId)}</p>
      <p class="footer-addr">${esc(site.contact.address)}</p>
      <div class="social-row">
        <a class="social-btn" href="${esc(site.contact.phoneHref)}" aria-label="打電話給${esc(site.nameZh)} ${esc(site.contact.phone)}" title="電話 ${esc(site.contact.phone)}">${footerIcons.phone}</a>
        <a class="social-btn" href="${url('/location/')}" aria-label="診所位置與交通" title="診所位置與交通">${footerIcons.pin}</a>
        <a class="social-btn" href="${esc(site.contact.facebookUrl)}" target="_blank" rel="noopener" aria-label="${esc(site.nameZh)}臉書粉絲專頁（另開新視窗）" title="臉書粉絲專頁">${footerIcons.facebook}</a>
        <a class="social-btn" href="${esc(site.contact.lineUrl)}" target="_blank" rel="noopener" aria-label="加入${esc(site.nameZh)} LINE 好友（另開新視窗）" title="LINE 官方帳號">${footerIcons.line}</a>
      </div>
    </div>
    <div class="footer-col">
      <h2 class="footer-title">看診時間</h2>
      ${site.hours.map((h) => `<p class="footer-hours"><span>${esc(h.day)}</span>${esc(h.time)}</p>`).join('\n      ')}
      <p class="footer-link"><a href="${url('/notice/')}">就醫須知：掛號與收費說明</a></p>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <!-- 醫療機構網際網路資訊管理辦法第 4 條：首頁須以明顯文字聲明，不可刪除 -->
    <p class="footer-legal">禁止任何網際網路服務業者轉錄本網站資訊供人點閱。但透過網路搜尋或超連結，直接進入本網站點閱者，不在此限。</p>
    <p>© ${new Date().getFullYear()} ${esc(site.nameZh)} ${esc(site.nameEn)}．本網站內容僅供健康資訊參考，不能取代醫師診斷與治療。</p>
  </div>
</footer>

${quickbar(o.slug)}
<script src="${url('/assets/js/config.js')}"></script>
<script src="${url('/assets/js/site.js')}" defer></script>
</body>
</html>
`;
}
