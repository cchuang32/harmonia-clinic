import { site } from '../../site.config.mjs';
import { url, esc } from '../layout.mjs';
import { icons } from '../components.mjs';

// ---------------------------------------------------------------------------
// 診所外觀照片：幫病人在現場認出門面，比地圖更實用。
// 留空 → 整區不顯示，版面不變。建議 3:2 橫幅。
// 由遠而近排：先從中山路上認出大樓，再走到門口。四張都已裁成 3:2，並清除 GPS 等中繼資料；
// 入鏡的汽機車車牌（與車內人物）要模糊處理（目前四張都沒有拍到車）。換照片時也要檢查這一點。
// ---------------------------------------------------------------------------
const exterior = [
  {
    src: '/assets/img/exterior-1-avenue.jpg',
    alt: '從中山路一段對面望向診所所在的大樓：幾棟高樓並排，其中一棟一樓是深色外牆、上方有木色直條格柵、掛著淺綠色招牌的店面，右側大樓一樓為巨人補習班。',
    caption: '在中山路上遠遠看，診所在高樓一樓、深色外牆掛淺綠色招牌的那一間。',
  },
  {
    src: '/assets/img/exterior-2-facade.jpg',
    alt: '從對街看君禾診所門面：二樓有木色直條格柵，一樓上方是淺綠色的君禾診所招牌與「君之健康 禾你同行」字樣，落地玻璃門內擺著花籃，右側有一座小女孩銅像，人行道上有保全公司的禁止停車立牌。',
    caption: '走近一點：木色格柵下方的淺綠色招牌，騎樓旁有一座小女孩銅像。',
  },
  {
    src: '/assets/img/exterior-3-sidewalk.jpg',
    alt: '站在人行道上看君禾診所：招牌寫著「君禾診所 HARMONIA CLINIC」與「君之健康 禾你同行」，騎樓下是整排落地玻璃窗，前方有植栽，右側是坐在石台上的小女孩銅像。',
    caption: '看到小女孩銅像，旁邊就是診所。',
  },
  {
    src: '/assets/img/exterior-4-arcade.jpg',
    alt: '君禾診所的騎樓走道：右側柱子上掛著「中山路一段 596 號」門牌，落地玻璃上是「君之健康 禾你同行」字樣與治療項目說明，走道往左延伸。',
    caption: '走進騎樓，認得門牌：中山路一段 596 號。',
  },
];

// 交通方式。要新增項目就往陣列裡再加一筆，圖示可用 train / bus / car。
// 已確認沒有可直達診所的公車路線，因此不列公車項目，改在清單下方說明。
const transport = [
  { icon: 'train', title: '火車', desc: '最近的車站為台鐵湖口車站，距離約 1 公里。實際步行時間會依路線、天候與個人行動狀況而異；行動不便或天候不佳時，可考慮轉乘計程車。' },
  { icon: 'car', title: '開車／機車', desc: '可使用診所大樓後方的湖口鄉王爺壟停車場。停車規則、費率與開放狀況可能異動，出發前可先確認現場公告。' },
];

// ---------------------------------------------------------------------------
// 從停車場走到診所的實景照片，由遠而近。三張都已裁成 3:2，並清除 GPS 等中繼資料；
// 停車場那張的車牌已模糊處理。
// ★ 王爺壟停車場由民間業者經營，不是診所的附設停車場，說明文字務必保留這一點。
// ---------------------------------------------------------------------------
const parkingWalk = [
  {
    src: '/assets/img/walk-1-parking.jpg',
    alt: '王爺壟停車場實景：診所大樓後方的平面停車場，可見出入口柵欄、自動繳費機與費率看板，後方為住宅大樓。',
    caption: '王爺壟停車場，位於診所大樓後方。',
  },
  {
    src: '/assets/img/walk-2-pay-station.jpg',
    alt: '停車場的自動繳費機與出口柵欄，繳費機上方掛有 CBM Parking 自動繳費機布條。',
    caption: '出場前先在自動繳費機繳費。',
  },
  {
    src: '/assets/img/walk-3-passage.jpg',
    alt: '兩棟大樓之間的通道入口，左側設有附扶手的斜坡道，通道盡頭通往中山路。',
    caption: '沿兩棟大樓之間的通道往前走，即可通往中山路上的診所正門。通道口設有無障礙坡道。',
  },
];

export function locationPage() {
  const body = `
<section class="page-head">
  <div class="wrap">
    <span class="eyebrow">Location</span>
    <h1>地理位置</h1>
    <p>${esc(site.contact.address)}<br>診所在住宅大樓的一樓，可能不是一眼就看得到的店面。找不到就打給我們，我們照你眼前的招牌告訴你往哪走。</p>
  </div>
</section>

${exterior.length ? `<section class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Our Place</span>
      <h2 class="section-title">認得出這個門面</h2>
      <p class="section-lead">到了中山路一段，看到這裡就是了。</p>
    </div>
    <div class="photo-grid photo-grid--${Math.min(exterior.length, 4)}">
      ${exterior.map((ph) => `<figure class="photo">
        <img src="${url(ph.src)}" alt="${esc(ph.alt)}" width="1200" height="800" loading="lazy">
        ${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}
      </figure>`).join('\n      ')}
    </div>
  </div>
</section>` : ''}

<section class="section">
  <div class="wrap">
    <div class="map-frame">
      <iframe
        title="${esc(site.nameZh)}地圖位置"
        src="https://maps.google.com/maps?cid=${site.contact.googleCid}&hl=zh-TW&z=17&output=embed"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen></iframe>
    </div>
    <div class="btn-row">
      <a class="btn btn--primary" href="${esc(site.contact.googleMapsUrl)}" target="_blank" rel="noopener">${icons.pin} 用 Google 地圖導航</a>
      <a class="btn btn--ghost" href="${esc(site.contact.phoneHref)}">${icons.phone} 撥打電話 ${esc(site.contact.phone)}</a>
    </div>

    <figure class="area-map">
      <div class="area-map-scroll">
      <img src="${url('/assets/img/area-map.svg')}" width="1120" height="760" loading="lazy"
        alt="君禾診所周邊示意圖：診所位於中山路一段東側的湖心花園大樓，正對面為蝦皮店到店湖口湖心店，西南斜對面為石二鍋，西北斜對面為星巴克湖口竹笪門市。大樓後方為王爺壟停車場，可沿湖心花園與新傳遠景之間的通道步行至診所正門。台鐵湖口車站位於北方約 1 公里。">
      </div>
      <figcaption>停車場位於大樓後方。停好車後，可沿兩棟大樓之間的通道步行至診所正門。示意地圖只呈現相對方位，不代表實際距離與比例。<span class="only-narrow">（手機可左右滑動看細節）</span></figcaption>
    </figure>

    <div class="learn-block">
      <h3 class="doctor-group-title">從停車場走到診所</h3>
      <p class="section-lead" style="font-size:15px">停好車之後的路線，照片由遠而近。<strong>王爺壟停車場由民間業者經營管理，並非君禾診所的附設停車場</strong>；診所無法提供停車優惠，也無法代為處理停車相關事宜。</p>
      <div class="photo-grid photo-grid--3">
        ${parkingWalk.map((ph) => `<figure class="photo">
          <img src="${url(ph.src)}" alt="${esc(ph.alt)}" width="1200" height="800" loading="lazy">
          <figcaption>${esc(ph.caption)}</figcaption>
        </figure>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="section section--tint">
  <div class="wrap">
    <div class="grid grid--2">
      <div>
        <div class="section-head">
          <span class="eyebrow">Hours</span>
          <h2 class="section-title">看診時間</h2>
        </div>
        <dl class="info-list">
          ${site.hours.map((h) => `<div class="info-row"><dt>${esc(h.day)}</dt><dd>${esc(h.time)}</dd></div>`).join('\n          ')}
        </dl>
        <p class="section-lead" style="font-size:14.5px">※ 國定假日與颱風天看診時間可能異動，出發前建議先來電 <a href="${esc(site.contact.phoneHref)}">${esc(site.contact.phone)}</a> 確認。</p>
        <p class="section-lead" style="font-size:14.5px">掛號方式、看診原則與收費說明，請見<a href="${url('/notice/')}">就醫須知</a>。</p>
      </div>

      <div>
        <div class="section-head">
          <span class="eyebrow">Getting Here</span>
          <h2 class="section-title">怎麼過來</h2>
        </div>
        <div class="transport">
          ${transport.map((t) => `<div class="transport-item">
            <div class="card-icon">${icons[t.icon]}</div>
            <div>
              <h3>${esc(t.title)}</h3>
              <p>${esc(t.desc)}</p>
            </div>
          </div>`).join('\n          ')}
        </div>
        <p class="section-lead" style="font-size:14.5px">※ 目前查無可直達診所的公車路線，建議開車、騎車，或由湖口車站轉乘計程車。公車路線可能調整，請以新竹縣即時交通資訊或地圖服務當日資料為準。</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="wrap measure">
    <div class="section-head">
      <span class="eyebrow">Contact</span>
      <h2 class="section-title">聯絡方式</h2>
    </div>
    <dl class="info-list">
      <div class="info-row"><dt>電話</dt><dd><a href="${esc(site.contact.phoneHref)}">${esc(site.contact.phone)}</a></dd></div>
      <div class="info-row"><dt>LINE</dt><dd>${esc(site.contact.lineId)}（加入好友後，可以在 LINE 裡預約掛號）</dd></div>
      <div class="info-row"><dt>線上掛號</dt><dd><a href="${esc(site.contact.bookingUrl)}" target="_blank" rel="noopener">前往線上掛號</a>（PinMed 掛號平台）</dd></div>
      <div class="info-row"><dt>地址</dt><dd>${esc(site.contact.address)}</dd></div>
      <div class="info-row"><dt>無障礙</dt><dd>診所大門是寬 120 公分的電動門，門口設有斜坡板，方便輪椅進出。從後方停車場過來，兩棟大樓之間的通道也設有附扶手的坡道。若使用輪椅、行動不便，或需要移位、上下診療床，建議掛號時先告訴我們，同仁會到門口協助。</dd></div>
    </dl>

    ${site.contact.lineQr ? `<div class="line-card">
      <img class="line-qr" src="${url(site.contact.lineQr)}" alt="${esc(site.nameZh)} LINE 官方帳號加入好友 QR 碼" width="600" height="600" loading="lazy">
      <div class="line-card-body">
        <h3>加入 LINE 好友</h3>
        <p>加入好友後，就可以在 LINE 裡預約掛號。用電腦看這一頁的話，請拿手機掃描左邊的 QR 碼；用手機看的話，直接按下面的按鈕就可以。</p>
        <a class="btn btn--primary" href="${esc(site.contact.lineUrl)}" target="_blank" rel="noopener">加入好友</a>
        <p class="line-id">LINE ID：${esc(site.contact.lineId)}</p>
      </div>
    </div>` : ''}
  </div>
</section>
`;

  return {
    title: '地理位置',
    titleArea: true,
    description: `${site.nameZh}地址：${site.contact.address}，電話 ${site.contact.phone}。看診時間、交通方式、停車資訊與聯絡方式。`,
    active: '/location/',
    canonical: '/location/',
    slug: 'location',
    breadcrumb: [{ name: '首頁', path: '/' }, { name: '地理位置' }],
    body,
  };
}
