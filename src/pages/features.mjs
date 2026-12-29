import { site } from '../../site.config.mjs';
import { url, esc } from '../layout.mjs';
import { icons } from '../components.mjs';

// ---------------------------------------------------------------------------
// ★ 請改成診所實際的特色與團隊資料。
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// 診療設備與服務。
//
// 每一項可加設備照片，取代預設的線條圖示（建議 3:2 橫幅）：
//   photo: '/assets/img/facility-xray.jpg',
//   photoAlt: '診間內的數位 X 光機',
// 不填則沿用圖示，版面不變。
//
// 每一項也可加一個文件連結，會顯示在說明文字下方（例如營養點滴的說明海報）：
//   doc: { href: '/assets/docs/nutrition-iv-poster.pdf', label: '看營養點滴說明海報（PDF）' },
// 不填則不顯示。
//
// 要連到站內的衛教文章，改用 link（在同一個分頁開啟）：
//   link: { href: '/20261225-shockwave-therapy/', label: '看體外震波治療的衛教文章' },
// 不填則不顯示。
//
// 衛教文字的寫法原則：只描述「這是什麼、過程如何」，不寫療效保證，
// 是否適用一律導回醫師評估。這是醫療廣告規範下最安全的寫法，
// 若要加入療效相關敘述，請先由醫師確認過再放。
// ---------------------------------------------------------------------------
const facilities = [
  {
    icon: 'xray', title: '數位 X 光機',
    photo: '/assets/img/facility-xray.jpg',
    photoAlt: '君禾診所 X 光室，右側為球管，左側為立位攝影板',
    desc: '用數位感測器取代傳統底片，拍完幾秒內影像就出現在螢幕上。醫師可以當場放大、調整對比，跟你一起看。主要用來觀察骨骼排列、骨折、關節間隙與部分退化變化。數位系統有助於簡化流程、控制劑量，但實際輻射量仍會依拍攝部位、姿勢、設備與攝影參數而不同。',
  },
  {
    icon: 'ultrasound', title: '肌肉骨骼神經超音波檢查',
    photo: '/assets/img/facility-ultrasound.jpg',
    photoAlt: '君禾診所的超音波檢查儀：上方是大尺寸螢幕，下方是觸控面板與操作鍵盤，兩側掛著探頭與凝膠瓶，左側為診療床',
    desc: '沒有輻射，能即時看見肌肉、肌腱、韌帶與周邊神經的狀態。最大的特點是「會動」——醫師可以一邊請你活動關節，一邊觀察組織在動作中的變化，這是靜態影像看不到的。檢查時只需在皮膚塗上凝膠，大部分情況下不會疼痛。',
  },
  {
    icon: 'syringe', title: '自體骨髓再生注射治療',
    desc: '自體骨髓再生治療，是抽取自己少量的骨髓液，不經離心處理，不加入抗凝劑，直接注射到受傷或疼痛的部位，利用骨髓中原有的間質基質細胞、生長因子、與細胞激素等，幫助身體啟動修復。因為使用的是自己的骨髓，不會有異體排斥的問題。至於骨髓從哪裡抽、需要治療幾次、多久一次，會依每個人的病況而不同，由醫師評估後為您說明。',
    link: { href: '/20260823-bma-guide/', label: '看自體骨髓再生注射的衛教文章' },
  },
  {
    icon: 'target', title: '超音波導引再生注射治療',
    desc: '超音波可即時觀察針尖與周邊神經血管，有助於提升部分關節及軟組織注射的定位準確性。',
  },
  {
    icon: 'shockwave', title: '體外震波治療',
    photo: '/assets/img/facility-shockwave-room.jpg',
    photoAlt: '君禾診所治療室裡的體外震波治療儀：推車上放著震波主機與治療探頭，檯面上備有多顆不同尺寸的傳導頭，左側為診療床',
    desc: '將聲波能量從體表傳入深層組織，不需開刀、不用麻醉，治療結束即可自行離開。單次約十幾分鐘，通常安排數次為一個療程。過程中會有痠脹感，強度會依你的耐受度調整。',
    link: { href: '/20261225-shockwave-therapy/', label: '看體外震波治療的衛教文章' },
  },
  {
    icon: 'iv', title: '營養點滴',
    // 從診所的營養點滴說明海報截取上半部（logo、標題與副標）製成 3:2 卡片圖。
    // 原檔備份在 ~/Pictures/君禾診所-原圖/logo與識別/營養點滴海報_65x80cm_原檔.pdf
    photo: '/assets/img/facility-nutrition-iv.jpg',
    photoAlt: '君禾診所營養點滴說明海報的上半部：上方是診所 logo 與 HARMONIA CLINIC 君禾診所字樣，中央大字「營養點滴」，下方寫著「為身體補給，為日常充電。本院提供個人化點滴評估與照護。」，背景是淺色底與橄欖葉',
    desc: '依個人狀況調配的靜脈輸液，讓水分、電解質與維生素等營養素直接進入血液循環。配方與是否需要施打須由醫師評估，並非人人適用；有慢性疾病或正在服藥者，請務必先告知醫師。',
    // 診所印製的 65×80 cm 說明海報，原檔未修改。檔案約 3.4 MB。
    doc: { href: '/assets/docs/nutrition-iv-poster.pdf', label: '看營養點滴說明海報（PDF）' },
  },
];

// 這段說明會出現在設備清單下方
const facilityNotice = '以上為一般性說明，僅供了解各項檢查與治療的原理與過程，無法取代醫師的診察與判斷。是否適用、療程次數與費用，須由醫師當面評估後決定；部分項目為自費，會在進行前先向你說明。';

// 敘述型特色，每一項會在「診療設備與服務」下方各自成為一個區塊。
// 陣列留空則整段不顯示。
const pillars = [
  {
    title: '空間像家一樣安心',
    desc: '木質調候診區、柔和照明與充足採光，並保留寬敞動線。',
    // 空間照片。留空 → 不顯示，版面照常。全部都已裁成 3:2，並清除 GPS 等中繼資料。
    // 順序照病人進門後的動線：門口 → 大門 → 櫃檯 → 候診區 → 通往診間的走道，最後是空氣清淨機。
    // 六張排成 2×3；之後增減照片時，盡量維持偶數張，才不會有一張孤零零落單。
    // ★ 門口照片只寫「有斜坡板、門寬 120 公分」，不要寫門口與人行道的高低差（網站主人的決定）。
    photos: [
      {
        src: '/assets/img/space-entrance-ramp-wide.jpg',
        alt: '君禾診所門面：上方是淺綠色的君禾診所招牌，中間的自動玻璃門敞開，門口地上橫鋪著一塊黑色斜坡板，門內可見櫃檯與木質牆面，左側玻璃上貼著門診時間表與 QR 碼。',
        caption: '大門是電動門，寬 120 公分，門口設有斜坡板，方便輪椅進出。',
      },
      {
        src: '/assets/img/space-1-entrance-202610.jpg',
        alt: '從衛教室旁看向診所大門：左側木質牆面貼有「健康從來就不是願望，而是我們一起經營的日常。」與 HARMONIA CLINIC 字樣，正前方是整面玻璃自動門，門外是騎樓與行道樹，陽光照進走道，右側為櫃檯與血壓計。',
        caption: '整面玻璃採光，白天光線會照進走道。',
      },
      {
        src: '/assets/img/space-2-reception-202610.jpg',
        alt: '君禾診所櫃檯正面：白色大理石檯面上有綠色圓形的診所標誌，後方木質牆面掛著 HARMONIA CLINIC 君禾診所字樣，右側木質牆面貼著標語，走道盡頭是衛教室。',
        caption: '櫃檯的檯面上有診所標誌，掛號與批價在這裡。',
      },
      {
        src: '/assets/img/space-3-waiting-202610.jpg',
        alt: '候診區：沿著落地窗擺放兩張木質長椅，陽光灑在木紋地板上，右側是標示「診間」的木門與牆上的告示，走道盡頭擺著盆栽。',
        caption: '候診區在落地窗旁，白天採光充足。',
      },
      {
        src: '/assets/img/space-4-corridor-202610.jpg',
        alt: '從櫃檯望向診所內部：左側是大理石櫃檯與掛著 HARMONIA CLINIC 君禾診所字樣的木牆，中間木質牆面貼著標語，走道牆上有衛教海報，右側落地窗旁擺著木質長椅與盆栽。',
        caption: '從櫃檯通往候診區與診間的動線。',
      },
      {
        src: '/assets/img/space-air-purifier-full.jpg',
        alt: '擺在木門前的直立式空氣清淨機，深灰色外殼，正面有 Honeywell 標誌；右側是櫃檯的大理石紋側面，上面有綠色圓形的診所標誌，底部亮著燈條。',
        caption: '櫃檯旁設有一台空氣清淨機，我們希望大家候診時，都能待在舒服一點的空氣裡。',
      },
    ],
  },
];

export function featuresPage() {
  const body = `
<section class="page-head">
  <div class="wrap">
    <span class="eyebrow">Why Harmonia</span>
    <h1>本院特色</h1>
    <p>設備的價值不在於做得多，而是用在真正需要的時候。每一項檢查或治療，都應先回答一個問題：結果會不會改變接下來的處置？</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Facilities</span>
      <h2 class="section-title">診療設備與服務</h2>
      <p class="section-lead">每一項檢查或治療在做什麼、過程是什麼樣子，先在這裡說清楚。</p>
    </div>
    <div class="grid grid--2">
      ${facilities.map((f) => `<div class="card${f.photo ? ' card--photo' : ''}">
        ${f.photo
          ? `<div class="card-photo"><img src="${url(f.photo)}" alt="${esc(f.photoAlt || f.title)}" loading="lazy"></div>`
          : `<div class="card-icon">${icons[f.icon]}</div>`}
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.desc)}</p>
        ${f.link ? `<a class="service-block-link" href="${url(f.link.href)}">${esc(f.link.label)}<span aria-hidden="true">→</span></a>` : ''}
        ${f.doc ? `<a class="service-block-link" href="${url(f.doc.href)}" target="_blank" rel="noopener">${esc(f.doc.label)}<span aria-hidden="true">→</span></a>` : ''}
      </div>`).join('\n      ')}
    </div>
    <p class="article-notice" style="margin-top:clamp(20px,3vw,28px)">※ ${esc(facilityNotice)}</p>
  </div>
</section>

${pillars.map((p) => `<section class="section section--paper">
  <div class="wrap measure">
    <div class="section-head">
      <span class="eyebrow">Our Space</span>
      <h2 class="section-title">${esc(p.title)}</h2>
    </div>
    <p class="section-lead">${esc(p.desc)}</p>
  </div>
  ${p.photos && p.photos.length ? `<div class="wrap">
    <div class="photo-grid photo-grid--${Math.min(p.photos.length, 4)}">
      ${p.photos.map((ph) => `<figure class="photo">
        <img src="${url(ph.src)}" alt="${esc(ph.alt)}" width="1200" height="800" loading="lazy">
        ${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}
      </figure>`).join('\n      ')}
    </div>
  </div>` : ''}
</section>`).join('\n')}

<section class="section section--paper">
  <div class="wrap measure">
    <div class="section-head">
      <span class="eyebrow">Our Promise</span>
      <h2 class="section-title">我們對自己的要求</h2>
    </div>
    <dl class="info-list">
      <div class="info-row"><dt>不過度醫療</dt><dd>不需要的檢查不做、不需要的藥不開。該轉診的時候，我們會直接告訴你。</dd></div>
      <div class="info-row"><dt>資訊透明</dt><dd>自費項目在做之前一定先說明內容與費用，你同意了我們才進行。</dd></div>
      <div class="info-row"><dt>尊重隱私</dt><dd>診間一次一位病人，病情討論不在櫃台進行。</dd></div>
      <div class="info-row"><dt>持續學習</dt><dd>醫療會進步，我們也要。團隊定期參與繼續教育與個案討論。</dd></div>
    </dl>
  </div>
</section>

<section class="section cta">
  <div class="wrap">
    <h2>把健康交給願意花時間的人</h2>
    <p>歡迎預約門診，或直接來診所走走。</p>
    <div class="btn-row">
      <a class="btn btn--primary" href="${site.contact.phoneHref}">${icons.phone} ${esc(site.contact.phone)}</a>
      <a class="btn btn--ghost" href="${url('/services/')}">看看治療項目</a>
    </div>
  </div>
</section>
`;

  return {
    title: '本院特色',
    titleArea: true,
    description: `設備不在於做得多，而是用在真正需要的時候。${site.nameZh}位於新竹湖口，備有數位 X 光、肌肉骨骼神經超音波、超音波導引注射、體外震波與營養點滴，原理與過程都說清楚。`,
    active: '/features/',
    canonical: '/features/',
    slug: 'features',
    breadcrumb: [{ name: '首頁', path: '/' }, { name: '本院特色' }],
    body,
  };
}
