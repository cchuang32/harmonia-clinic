// ===========================================================================
// 君禾診所 Harmonia Clinic — 全站設定
// 只要改這個檔案，全站（頁首、頁尾、SEO、計數器）都會跟著換。
// 改完記得跑：npm run build
// ===========================================================================

export const site = {
  nameZh: '君禾診所',
  nameEn: 'Harmonia Clinic',
  slogan: '君之健康，禾你同行',        // 品牌標語（首頁主視覺）
  tagline: '健康，像深呼吸一樣自然。',  // 頁尾與預設 SEO 描述用

  // 網站正式網址（結尾不要加 /），用於 canonical、og:url 與 sitemap.xml。
  // 之後接上自己的子網域（例如 https://blog.你的網域.tw）時，記得一起改這裡。
  url: 'https://harmoniaclinic.net',

  // 聯絡資訊（請改成診所實際資料）
  contact: {
    phone: '03-5900298',
    phoneHref: 'tel:+88635900298',
    // 2026-11 起顯示專屬 ID @harmoniaclinic。原本的 @855wbxpl 是同一個帳號的系統 ID，
    // 下面的 lineUrl 與 QR 碼都還指向它，仍然有效，不用換。
    lineId: '@harmoniaclinic',
    // 加入好友的連結與 QR 碼。兩者都是 LINE 官方網址（lin.ee），
    // QR 碼由 LINE 官方帳號後台產生，沒有經過第三方轉址。
    lineUrl: 'https://lin.ee/symEgb8',
    lineQr: '/assets/img/line-qr.png',
    // 線上掛號頁（PinMed）。Google 商家的「線上預訂」也是連到這裡，2026-12-13 黃醫師確認已開放。
    bookingUrl: 'https://pinmed.co/clinic/hxryl2py',
    // 臉書粉絲專頁「君禾診所 - 黃佳君醫師」。首頁的臉書按鈕與 seo.sameAs 都指向這一個。
    facebookUrl: 'https://www.facebook.com/cc.huang32/',
    // email 目前網站上沒有顯示（地理位置頁已移除該欄），保留備用
    email: 'service@harmonia-clinic.tw',
    address: '新竹縣湖口鄉中山路一段 596 號',
    // Google 商家檔案（2026-10 建立）。cid 是 Google 給這間店的固定編號，
    // 地圖嵌入、導航按鈕、結構化資料都用它，才會精準指到「君禾診所」這個商家，
    // 地圖上標出店名，而不是只有一個地址圖釘。
    // 不要改回用「店名＋地址」查詢：實測會被 Google 帶到竹北，位置完全錯誤。
    googleCid: '35871848415741035',
    googleMapsUrl: 'https://maps.google.com/?cid=35871848415741035',
    // 診所在地圖上的座標，取自 Google 商家頁，給結構化資料用
    geo: { lat: 24.8949729, lng: 121.0419893 },
  },

  // 看診時間（地理位置頁 + 頁尾使用）
  hours: [
    { day: '星期一 ~ 星期五', time: '09:00–12:00　16:00–18:00　18:30–20:30' },
    { day: '星期六', time: '09:00–12:00' },
    { day: '星期日 / 國定假日', time: '休診' },
  ],

  // 給 Google 看的診所資料（不會顯示在網頁上，寫在原始碼裡）。
  // 上面的 address 或 hours 有改，記得回來一起改這裡。
  // 內容署名。醫師介紹頁、文章署名、療程頁的「撰寫與審閱」都從這裡取，
  // 改一次全站同步。頭銜的寫法見 CLAUDE.md 第一節。
  physician: {
    name: '黃佳君 醫師',
    role: '麻醉科．疼痛科專科醫師',
    page: '/doctors/',
  },

  seo: {
    // 給 Google 的診所簡介（不會顯示在網頁上）。比 tagline 具體，機器才讀得懂在做什麼。
    clinicDescription: '位於新竹縣湖口鄉的診所，由具麻醉科專科資格的黃佳君醫師看診。診療範圍包含慢性病追蹤、感冒過敏等急性症狀，以及肩頸腰背、關節與神經相關疼痛；備有數位 X 光、肌肉骨骼神經超音波、超音波導引注射、再生注射與體外震波。',

    // 主要服務地區（給在地搜尋用）
    areaServed: ['湖口鄉', '新豐鄉', '竹北市', '新竹縣'],

    // ★ 診所在其他平台的正式頁面，例如 Google 商家、Facebook 粉專、Instagram。
    //   這是 Google 確認「這是同一間真實診所」最重要的訊號，拿到網址就填進來。
    //   格式：['https://...', 'https://...']；留空陣列則不輸出。
    sameAs: [
      'https://www.facebook.com/cc.huang32',   // Facebook 粉絲專頁「君禾診所 - 黃佳君醫師」
      'https://maps.google.com/?cid=35871848415741035', // Google 商家檔案「君禾診所」
    ],

    // 首頁 <title> 會接在「君禾診所 Harmonia Clinic」後面，讓搜尋看得到地區與科別。
    // 留空字串則不加。其他頁面不受影響。
    homeTitleSuffix: '新竹湖口診所・慢性病與疼痛診療',

    // 固定頁（治療項目、地理位置、醫師介紹⋯）的 <title> 會在診所名前面加上這個地區，
    // 例如「治療項目｜新竹湖口 君禾診所 Harmonia Clinic」，讓搜尋「湖口診所」的人比較容易找到。
    // 文章頁不加（文章標題本身已經很長）。留空字串則不加。
    pageTitleArea: '新竹湖口',
    streetAddress: '中山路一段 596 號',
    addressLocality: '湖口鄉',
    addressRegion: '新竹縣',
    postalCode: '303',
    // 看診時間的機器可讀版本。days 用英文星期，時間用 24 小時制。
    openingHours: [
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '12:00' },
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '16:00', closes: '18:00' },
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '18:30', closes: '20:30' },
      { days: ['Saturday'], opens: '09:00', closes: '12:00' },
    ],
  },

  // 頁籤（頁首導覽列）
  nav: [
    { label: '首頁', href: '/' },
    { label: '治療項目', href: '/services/' },
    { label: '自體骨髓及PRP再生注射', href: '/regeneration/' },
    { label: '本院特色', href: '/features/' },
    { label: '醫師介紹', href: '/doctors/' },
    { label: '衛教文章', href: '/articles/' },
    { label: '地理位置', href: '/location/' },
  ],

  // 首頁最上方的 banner。目前放的是診所橫式 logo（等比例顯示，不裁切）。
  // 換圖時要做兩件事：
  //   1. width / height 填新圖的實際像素尺寸，畫面才不會在載入時跳動。
  //   2. 若新圖底色不是橄欖綠 #9cab80，記得同時改 assets/css/style.css 的 --brand。
  hero: {
    // image：分享縮圖（og:image）與結構化資料的後備圖，要有一定的留白才好看。
    image: '/assets/img/logo-horizontal.jpg',
    alt: '君禾診所 Harmonia Clinic',
    width: 1200,
    height: 481,
    // banner：首頁最上方綠色帶裡的那張圖，是從設計師的 AI 原始檔抽出來的
    // 「向量」白色 logo（SVG），背景透明，綠帶的底色直接透出來。
    // 向量的意思是它存的是線條的數學描述而不是像素，放到多大都不會糊，
    // 而且沒有方形邊界，不會像 JPG 那樣浮出一塊底色略差的方框。
    // 綠帶高度改由 CSS 的 padding 控制，logo 才能放大而不把版面一起撐高。
    // 原始 AI 檔與抽取腳本放在 ~/Pictures/君禾診所-原圖/logo與識別/。
    banner: '/assets/img/logo-banner.svg',
    bannerWidth: 596,
    bannerHeight: 164,
  },
};

// ---------------------------------------------------------------------------
// Supabase 瀏覽計數器設定
// 到 Supabase 專案 → Project Settings → Data API 取得，貼在下面。
// anon key 是「可公開」的金鑰，放在前端是正常且安全的用法。
// 沒填也不會壞：計數器會安靜地不顯示，網站其他部分照常運作。
// ---------------------------------------------------------------------------
export const supabase = {
  url: 'https://wqcxsjvhmbqigvjoglji.supabase.co',
  // 新版 Supabase 的 publishable key（相當於舊版的 anon key），設計上就是公開放在前端。
  anonKey: 'sb_publishable_yj-FrOsfcGqSOlsQciEHiw_NHS-YNDc',
};
