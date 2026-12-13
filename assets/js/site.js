/* ==========================================================================
   君禾診所 Harmonia Clinic — 前端行為
   1) 手機選單開闔
   2) 文字大小按鈕（A− / A+）
   3) 列印時展開文章摺疊區
   4) Supabase 瀏覽計數器（每頁獨立、首頁卡片同步顯示）
   5) 聯絡按鈕點擊次數（電話、LINE、線上掛號、看診時間、導航）
   計數器沒設定或連線失敗時，網站其他功能完全不受影響。
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. 手機選單 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? '開啟選單' : '關閉選單');
      nav.classList.toggle('is-open', !open);
    });

    // 點選單以外的地方 / 按 Esc 就收起來
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
    // 回到桌機寬度時重置狀態
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 2. 文字大小 ---------- */
  // 三段：0 標準、1 大、2 特大。實際放大寫在 style.css 的 html[data-fs]。
  // 選擇存在 localStorage；<head> 裡有一小段程式會在畫面出現前先套用。
  var fsBtns = document.querySelectorAll('.fs-btn');
  if (fsBtns.length) {
    var root = document.documentElement;
    var fsLevel = Number(root.getAttribute('data-fs')) || 0;
    var fsApply = function () {
      if (fsLevel) root.setAttribute('data-fs', String(fsLevel));
      else root.removeAttribute('data-fs');
      fsBtns.forEach(function (b) {
        var next = fsLevel + Number(b.getAttribute('data-fs-step'));
        b.disabled = next < 0 || next > 2;
      });
    };
    fsBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        fsLevel = Math.max(0, Math.min(2, fsLevel + Number(b.getAttribute('data-fs-step'))));
        fsApply();
        try { localStorage.setItem('harmonia-fs', String(fsLevel)); } catch (e) { /* 無痕模式等情況：這次有效，換頁不記得 */ }
      });
    });
    fsApply();
  }

  /* ---------- 3. 列印時展開摺疊區 ---------- */
  // 印給病人的紙本不能缺內容。印之前把收起來的全部打開，印完再收回去。
  var printOpened = [];
  window.addEventListener('beforeprint', function () {
    printOpened = Array.prototype.filter.call(document.querySelectorAll('details.fold'), function (d) { return !d.open; });
    printOpened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    printOpened.forEach(function (d) { d.open = false; });
    printOpened = [];
  });

  /* ---------- 4. 瀏覽計數器 ---------- */
  var CFG = window.HARMONIA_CONFIG || {};
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return;

  var API = CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1';
  var HEADERS = {
    'apikey': CFG.supabaseAnonKey,
    'Authorization': 'Bearer ' + CFG.supabaseAnonKey,
    'Content-Type': 'application/json',
  };

  var pageSlug = document.body.getAttribute('data-page-slug') || 'home';

  // 這一頁需要顯示數字的所有 slug（含首頁卡片上的每篇文章）
  var targets = {};
  var nodes = document.querySelectorAll('[data-count-slug]');
  for (var i = 0; i < nodes.length; i++) {
    var s = nodes[i].getAttribute('data-count-slug');
    if (!s) continue;
    (targets[s] = targets[s] || []).push(nodes[i]);
  }

  function render(slug, value) {
    var list = targets[slug];
    if (!list) return;
    var text = Number(value).toLocaleString('zh-Hant-TW');
    for (var j = 0; j < list.length; j++) {
      list[j].textContent = text;
      var wrap = list[j].closest ? list[j].closest('[data-view-wrap]') : null;
      if (wrap) wrap.setAttribute('data-empty', '0');
    }
  }

  // 同一個瀏覽階段只加一次，重新整理不會灌水
  function shouldCount() {
    try {
      var key = 'hv:' + pageSlug;
      if (sessionStorage.getItem(key)) return false;
      sessionStorage.setItem(key, '1');
      return true;
    } catch (e) {
      return true; // 無痕模式等情況：照算
    }
  }

  function increment() {
    return fetch(API + '/rpc/increment_view', {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ page_slug: pageSlug }),
    }).then(function (r) {
      if (!r.ok) throw new Error('rpc ' + r.status);
      return r.json();
    }).then(function (v) {
      render(pageSlug, v);
    });
  }

  function readAll() {
    var slugs = Object.keys(targets);
    if (!slugs.length) return Promise.resolve();
    var list = slugs.map(function (s) { return '"' + s + '"'; }).join(',');
    return fetch(API + '/page_views?select=slug,views&slug=in.(' + encodeURIComponent(list) + ')', {
      headers: HEADERS,
    }).then(function (r) {
      if (!r.ok) throw new Error('read ' + r.status);
      return r.json();
    }).then(function (rows) {
      var seen = {};
      rows.forEach(function (row) { seen[row.slug] = row.views; render(row.slug, row.views); });
      // 資料庫還沒有紀錄的（新文章）顯示 0，避免永遠空白
      slugs.forEach(function (s) { if (!(s in seen)) render(s, 0); });
    });
  }

  /* ---------- 5. 聯絡按鈕點擊次數 ---------- */
  // 借用同一個「+1」函式，按月累計，只記「哪個按鈕、在哪一頁、被點幾次」，
  // 不記任何人的資料。名稱格式：tap-年月-按鈕-位置-頁面，
  // 例如 tap-202612-phone-bar-20261119-accessory-navicular。
  // 位置：bar＝手機底部快捷列、footer＝頁尾、page＝內文。
  // 點了不等於真的打通電話或掛號成功。同一次瀏覽、同一顆按鈕只算一次。
  function tapKind(a) {
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) return 'phone';
    if (h.indexOf('https://lin.ee/') === 0) return 'line';
    if (h.indexOf('https://pinmed.co/') === 0) return 'booking';
    if (h.indexOf('https://maps.google.com/') === 0) return 'map';
    if (/\/notice\/#hours$/.test(h)) return 'hours';
    return '';
  }
  // 只有正式網站才送出；本機預覽只在主控台顯示，測試不會灌進正式數字。
  var canonical = document.querySelector('link[rel="canonical"]');
  var isLive = !!canonical && canonical.href.indexOf(location.origin + '/') === 0;

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    var kind = a ? tapKind(a) : '';
    if (!kind) return;
    var place = a.closest('.quickbar') ? 'bar' : a.closest('.site-footer') ? 'footer' : 'page';
    var d = new Date();
    var slug = 'tap-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + kind + '-' + place + '-' + pageSlug;
    try {
      if (sessionStorage.getItem('ht:' + slug)) return;
      sessionStorage.setItem('ht:' + slug, '1');
    } catch (err) { /* 無痕模式等情況：照算 */ }
    if (!isLive) {
      if (window.console && console.info) console.info('[tap]', slug);
      return;
    }
    // keepalive：點了連結離開這一頁，這筆仍會送完。失敗就算了，不影響按鈕本身。
    fetch(API + '/rpc/increment_view', {
      method: 'POST', headers: HEADERS, keepalive: true, body: JSON.stringify({ page_slug: slug }),
    }).catch(function () {});
  });

  var work = shouldCount() ? increment() : Promise.resolve();
  work.then(readAll).catch(function (err) {
    if (window.console && console.debug) console.debug('[view counter]', err.message);
  });
})();
