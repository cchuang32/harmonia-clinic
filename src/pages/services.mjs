import { site } from '../../site.config.mjs';
import { url, esc } from '../layout.mjs';
import { icons } from '../components.mjs';

// ---------------------------------------------------------------------------
// 診所主治項目。要增減項目，直接改下面的 items 陣列，然後 npm run build。
// ---------------------------------------------------------------------------
const groups = [
  {
    icon: 'shield',
    title: '慢性病',
    sub: '長期追蹤',
    items: ['糖尿病', '高血壓', '高血脂', '痛風'],
  },
  {
    icon: 'stethoscope',
    title: '急性症狀',
    sub: '當天不舒服，當天就可以來',
    items: ['感冒', '呼吸道', '腸胃道', '皮膚', '過敏'],
    // 讓搜尋「湖口看感冒」「湖口診所感冒」的人知道這裡有看（2026-12-02 黃醫師確認）
    note: '例如發燒、喉嚨痛、咳嗽、流鼻水，拉肚子、嘔吐、胃痛，皮膚癢、起疹子，過敏性鼻炎等日常不適。若出現呼吸困難、胸痛、意識不清，或嚴重腹痛、無法進食喝水，請直接前往急診。',
  },
  {
    icon: 'bone',
    title: '肌肉骨骼神經疼痛',
    wide: true,
    // 依身體部位分組。病人通常知道自己「哪裡痛」，不見得知道病名，
    // 先讓他找到部位，再往下找名稱。
    // reads：該部位的相關衛教文章 [網址, 顯示文字]。有新文章時加在這裡。
    subgroups: [
      { label: '脊椎腰背', items: ['肩頸痠痛', '腰痠背痛', '坐骨神經痛', '椎間盤突出', '脊椎滑脫', '脊椎狹窄', '骨刺'],
        reads: [
          ['/20261206-first-visit-neck-back-pain/', '第一次看診會做哪些評估'],
          ['/20260906-lumbar-stenosis/', '腰椎狹窄一定要開刀嗎'],
          ['/20261025-stiff-neck/', '落枕一直反覆'],
        ] },
      { label: '肩肘手', items: ['五十肩', '肩夾擠', '肩旋轉肌腱撕裂傷', '網球肘', '媽媽手', '腕隧道症候群', '扳機指'],
        reads: [
          ['/20261105-frozen-shoulder/', '五十肩會自己好嗎'],
          ['/20261017-rotator-cuff-tear/', '旋轉肌腱撕裂一定要開刀嗎'],
          ['/20261129-calcific-tendinitis/', '肩膀鈣化一定要清掉嗎'],
        ] },
      { label: '膝與足', items: ['膝退化性關節炎', '十字韌帶撕裂傷', '膝半月板撕裂傷', '足底筋膜炎'],
        reads: [['/20261119-accessory-navicular/', '腳內側多一塊凸骨：副舟狀骨']] },
      { label: '其他疼痛', items: ['扭拉挫傷', '手術後疼痛', '運動傷害'],
        reads: [['/20260920-pain-four-steps/', '骨骼肌肉疼痛，治療的四個階梯']] },
    ],
  },
  {
    icon: 'syringe',
    title: '再生注射治療',
    items: ['自體骨髓再生注射治療', 'PRP 再生注射治療'],
    note: '自費項目。是否適合、療程次數與費用，由醫師於門診評估後說明。',
    // link：填了就在區塊底部出現一行連結
    link: { href: '/regeneration/', label: '看自體骨髓及 PRP 再生注射的完整說明' },
  },
  {
    icon: 'heart',
    title: '其他',
    items: ['預防保健', '疫苗施打', '抽血健康檢查', '慢性疲勞調理', '營養點滴'],
    note: '部分項目為自費，由醫師於門診評估後說明。',
  },
];

const chips = (items) => `<ul class="chip-list">${items.map((i) => `<li class="chip">${esc(i)}</li>`).join('')}</ul>`;

const block = (g) => `<div class="card service-block${g.wide ? ' service-block--wide' : ''}">
        <div class="service-block-head">
          <div class="card-icon">${icons[g.icon]}</div>
          <h3>${esc(g.title)}</h3>
          ${g.sub ? `<span class="service-block-sub">${esc(g.sub)}</span>` : ''}
        </div>
        ${g.subgroups
          ? `<div class="service-sub">${g.subgroups.map((sg) => `<div class="service-sub-row">
          <span class="service-sub-label">${esc(sg.label)}</span>
          <div>${chips(sg.items)}${sg.reads
            ? `<p class="service-reads">相關文章：${sg.reads.map(([h, t]) => `<a href="${url(h)}">${esc(t)}</a>`).join('、')}</p>`
            : ''}</div>
        </div>`).join('\n          ')}</div>`
          : chips(g.items)}
        ${g.note ? `<p class="service-block-note">${esc(g.note)}</p>` : ''}
        ${g.link ? `<a class="service-block-link" href="${url(g.link.href)}">${esc(g.link.label)}<span aria-hidden="true">→</span></a>` : ''}
      </div>`;

export function servicesPage() {
  const body = `
<section class="page-head">
  <div class="wrap">
    <span class="eyebrow">Services</span>
    <h1>治療項目</h1>
    <p>從慢性病的長期追蹤、突發的急性症狀，到肩頸腰背與關節的疼痛問題，都是我們看診的範圍。不確定自己該看哪一項，直接打電話問我們也可以。</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="service-grid">
      ${groups.map(block).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--tint">
  <div class="wrap measure">
    <div class="section-head">
      <span class="eyebrow">Before You Come</span>
      <h2 class="section-title">看診前，可以先準備</h2>
    </div>
    <dl class="info-list">
      <div class="info-row"><dt>健保卡與身分證明</dt><dd>請攜帶健保卡及身分證明文件。</dd></div>
      <div class="info-row"><dt>過去檢查資料</dt><dd>若有近期抽血、X 光、超音波、核磁共振、或他院病歷摘要，可以一起帶來。</dd></div>
      <div class="info-row"><dt>疼痛問題</dt><dd>建議穿著寬鬆、方便活動的衣物。可以事先記下疼痛位置、發生時間、加重動作、曾接受的治療及目前用藥。</dd></div>
      <div class="info-row"><dt>想問的問題</dt><dd>把問題先記在手機裡。看診時逐一確認，通常比回家後才想起來更實用。</dd></div>
    </dl>
    <p class="section-lead" style="font-size:15px">掛號方式、看診原則與收費說明，請見<a href="${url('/notice/')}">就醫須知</a>。</p>
  </div>
</section>

<section class="section cta">
  <div class="wrap">
    <h2>有想問的，來門診慢慢說</h2>
    <p>預約掛號，或先打電話讓我們了解你的狀況。</p>
    <div class="btn-row">
      <a class="btn btn--primary" href="${esc(site.contact.phoneHref)}">${icons.phone} ${esc(site.contact.phone)}</a>
      <a class="btn btn--ghost" href="${url('/location/')}">診所位置與時間</a>
    </div>
  </div>
</section>
`;

  return {
    title: '治療項目',
    titleArea: true,
    description: '門診範圍：慢性病追蹤（糖尿病、高血壓、高血脂、痛風）、感冒過敏與腸胃不適等急性症狀、肩頸腰背與關節疼痛、再生注射、預防保健與疫苗施打。新竹湖口，星期一至六看診。',
    active: '/services/',
    canonical: '/services/',
    slug: 'services',
    breadcrumb: [{ name: '首頁', path: '/' }, { name: '治療項目' }],
    body,
  };
}
