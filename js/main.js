(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var lang = root.lang === 'fa' ? 'fa' : 'en';
  var EMAIL = 'hosseinmaharlooie@gmail.com';

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* ---------- Language & theme ---------- */
  var TITLES = {
    en: 'Mohammadhossein Maharlooei — Backend Engineer · Django & Laravel',
    fa: 'محمدحسین مهارلوئی — مهندس Backend · Django و Laravel'
  };
  function setLang(l) {
    lang = l; root.lang = l; root.dir = l === 'fa' ? 'rtl' : 'ltr';
    d.title = TITLES[l];
    try { localStorage.setItem('lang', l); } catch (e) {}
    $('#langBtn').setAttribute('aria-label', l === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی');
    updateDesc();
  }
  $('#langBtn').addEventListener('click', function () { setLang(lang === 'fa' ? 'en' : 'fa'); });
  d.title = TITLES[lang];

  var themeMeta = $('meta[name="theme-color"]');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#10100F' : '#F3F1EC');
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  setTheme(root.getAttribute('data-theme') || 'light');
  $('#themeBtn').addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });

  /* ---------- Tehran clock ---------- */
  var clock = $('#clock');
  function tick() {
    try { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); } catch (e) {}
  }
  tick(); setInterval(tick, 20000);

  /* ---------- Header, progress ---------- */
  var header = $('.header'), progress = $('.progress'), raf = false;
  function onScroll() {
    var sy = window.scrollY, max = root.scrollHeight - window.innerHeight;
    header.classList.toggle('is-solid', sy > 30);
    progress.style.transform = 'scaleX(' + (max > 0 ? sy / max : 0) + ')';
    raf = false;
  }
  window.addEventListener('scroll', function () { if (!raf) { raf = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var btn = $('#menuBtn');
  function setMenu(open) {
    d.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    d.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', function () { setMenu(!d.body.classList.contains('menu-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });

  /* ---------- Reveal + active nav ---------- */
  function ready() { root.classList.add('is-ready'); }
  if (d.fonts && d.fonts.ready) { d.fonts.ready.then(function () { setTimeout(ready, 60); }); setTimeout(ready, 900); } else { ready(); }

  var revs = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    revs.forEach(function (el) { io.observe(el); });
  } else { revs.forEach(function (el) { el.classList.add('is-in'); }); }

  var navMap = {}, navLinks = $$('#nav a');
  navLinks.forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove('is-active'); });
          if (navMap[e.target.id]) navMap[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navMap).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- Work accordion ---------- */
  function setRow(row, open) {
    row.classList.toggle('is-open', open);
    var b = $('.row__head', row); if (b) b.setAttribute('aria-expanded', String(open));
  }
  $$('.row__head').forEach(function (h) {
    h.addEventListener('click', function () { var row = h.parentNode; setRow(row, !row.classList.contains('is-open')); });
  });
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#case-"]');
    if (!a) return;
    var row = d.getElementById(a.getAttribute('href').slice(1));
    if (row && row.classList.contains('row')) setRow(row, true);
  });

  /* ---------- Résumé links ---------- */
  function driveDownload(u) {
    var m = u.match(/\/file\/d\/([^/?#]+)/) || u.match(/[?&]id=([^&#]+)/);
    return (m && /drive\.google\.com/.test(u)) ? 'https://drive.google.com/uc?export=download&id=' + m[1] : u;
  }
  var RES = (window.RESUME_URL || '').trim();
  $$('[data-resume]').forEach(function (a) {
    if (RES) { a.href = driveDownload(RES); a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    else a.addEventListener('click', function (e) {
      e.preventDefault();
      toast(lang === 'fa' ? 'لینک رزومه هنوز تنظیم نشده — js/config.js را ویرایش کن' : 'Résumé link not set yet — edit js/config.js');
    });
  });

  /* ---------- Copy email ---------- */
  var copyBtn = $('#copyBtn');
  copyBtn.addEventListener('click', function () {
    var done = function () { toast(lang === 'fa' ? 'ایمیل کپی شد' : 'Email copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, fallback); else fallback();
    function fallback() {
      var t = d.createElement('textarea'); t.value = EMAIL; t.style.position = 'fixed'; t.style.opacity = '0'; d.body.appendChild(t); t.select();
      try { d.execCommand('copy'); done(); } catch (e) {} d.body.removeChild(t);
    }
  });

  /* ============================================================
     Request trace — illustrative path through each kind of system
     ============================================================ */
  var SCEN = [
    { tab: 'NikanCC', verb: 'POST', path: '/api/v1/transactions/', code: '201 Created', cls: 'ok', ms: 46, id: 'nikancc',
      desc: { en: 'A purchase is recorded, loyalty points are calculated in one database transaction, and the SMS goes out through a background queue — so the cashier never waits for it.',
              fa: 'ثبت خرید مشتری، محاسبه امتیاز وفاداری در یک تراکنش دیتابیس و ارسال پیامک از طریق صف پس‌زمینه — تا صندوقدار منتظر پیامک نماند.' },
      nodes: [
        { n: 'Client', s: 'React admin dashboard', ms: 0, who: 'client', t: 'POST /api/v1/transactions/' },
        { n: 'Nginx', s: 'reverse proxy · Docker', ms: 3, who: 'nginx', t: 'proxy_pass → web:8000' },
        { n: 'Django · DRF', s: 'auth · permissions · validation', ms: 12, who: 'drf', t: 'token ok · role allowed · payload valid' },
        { n: 'PostgreSQL', s: 'atomic write · tuned queries', ms: 31, who: 'postgres', t: 'COMMIT · loyalty points calculated' },
        { n: 'Redis · Celery', s: 'background queue', ms: 38, who: 'celery', t: 'enqueue notify_customer', async: true }
      ], tail: { ms: 168, who: 'worker', t: 'SMS / notification sent' } },
    { tab: 'Nobat', verb: 'POST', path: '/api/appointments/', code: '201 Created', cls: 'ok', ms: 44, id: 'nobat',
      desc: { en: 'A patient books a slot: identity is checked, availability is verified, and the booking is saved and added to their history.',
              fa: 'بیمار نوبت می‌گیرد: هویت بررسی می‌شود، آزاد بودن زمان تأیید می‌شود و رزرو ثبت و به تاریخچه او اضافه می‌شود.' },
      nodes: [
        { n: 'Client', s: 'React · patient profile', ms: 0, who: 'client', t: 'POST /api/appointments/' },
        { n: 'Django · DRF', s: 'identity · validation', ms: 9, who: 'drf', t: 'session ok · identity verified' },
        { n: 'Scheduler', s: 'slot availability', ms: 18, who: 'booking', t: 'slot is free · window valid' },
        { n: 'PostgreSQL', s: 'transactional booking', ms: 33, who: 'postgres', t: 'COMMIT · appointment stored' },
        { n: 'Confirmation', s: 'history updated', ms: 41, who: 'api', t: 'added to patient history' }
      ] },
    { tab: 'POS', verb: 'POST', path: '/pos/sales', code: '201 Created', cls: 'ok', ms: 41, id: 'pos',
      desc: { en: 'A sale at the counter: the cart is validated, the sale and the stock change are saved together, and the invoice, cashbox and daily totals follow.',
              fa: 'یک فروش در صندوق: سبد اعتبارسنجی می‌شود، فروش و تغییر موجودی با هم ثبت می‌شوند و فاکتور، صندوق و جمع روزانه به‌روز می‌شوند.' },
      nodes: [
        { n: 'Cashier', s: 'Blade POS screen', ms: 0, who: 'pos', t: 'POST /pos/sales' },
        { n: 'Laravel', s: 'validation · policies', ms: 8, who: 'laravel', t: 'cart valid · cashier authorised' },
        { n: 'MySQL', s: 'sale + stock, one transaction', ms: 24, who: 'mysql', t: 'COMMIT · sale saved · stock updated' },
        { n: 'Ledger', s: 'invoice · cashbox entry', ms: 31, who: 'ledger', t: 'invoice issued · cashbox entry posted' },
        { n: 'Reports', s: 'daily totals', ms: 37, who: 'reports', t: 'daily totals refreshed' }
      ] },
    { tab: 'Apadana', verb: 'POST', path: '/checkout', code: '302 Found', cls: 'redir', ms: 34, id: 'apadana',
      desc: { en: 'Checkout in the store: the cart is validated, the order is created, and the customer is handed over to the payment flow.',
              fa: 'تسویه‌حساب در فروشگاه: سبد خرید بررسی می‌شود، سفارش ساخته می‌شود و مشتری به فرآیند پرداخت منتقل می‌شود.' },
      nodes: [
        { n: 'Browser', s: 'Blade storefront', ms: 0, who: 'browser', t: 'POST /checkout' },
        { n: 'Laravel', s: 'cart · auth', ms: 9, who: 'laravel', t: 'cart valid · user authenticated' },
        { n: 'MySQL', s: 'order created', ms: 22, who: 'mysql', t: 'COMMIT · order created' },
        { n: 'Payment', s: 'gateway hand-off', ms: 30, who: 'payment', t: 'redirect → payment flow' }
      ] }
  ];

  var tabsEl = $('.tabs'), nodesEl = $('#trNodes'), logEl = $('#trLog'), statEl = $('#trStatus'), pathEl = $('#trPath'), descEl = $('#trDesc'), linkEl = $('#trLink'), verbEl = $('.trace__req .verb');
  var cur = 0, timers = [], auto = true, visible = false;
  SCEN.forEach(function (s, i) {
    var b = d.createElement('button'); b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = s.tab;
    b.addEventListener('click', function () { auto = false; run(i); });
    tabsEl.appendChild(b);
  });
  function updateDesc() { descEl.textContent = SCEN[cur].desc[lang]; }
  function pad(s, n) { while (s.length < n) s += ' '; return s; }
  function line(ms, who, text, cls) {
    var t = '+' + ('000' + ms).slice(-3) + 'ms';
    logEl.innerHTML += '<span class="t">' + t + '</span>  <span class="who">' + pad(who, 9) + '</span>' + (cls ? '<span class="' + cls + '">' + text + '</span>' : text) + '\n';
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function build(i) {
    cur = i; var s = SCEN[i];
    $$('.tab', tabsEl).forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
    verbEl.textContent = s.verb; pathEl.textContent = s.path;
    statEl.textContent = '…'; statEl.className = 'status';
    linkEl.setAttribute('href', '#case-' + s.id);
    updateDesc(); logEl.innerHTML = '';
    nodesEl.style.setProperty('--n', s.nodes.length);
    nodesEl.innerHTML = s.nodes.map(function (n) {
      return '<li class="node"><span class="node__line"><i></i></span><span class="node__n">' + n.n + '</span><span class="node__s">' + n.s + '</span>' + (n.async ? '<span class="node__async">async</span>' : '') + '</li>';
    }).join('');
  }
  function run(i) {
    clearTimers(); build(i); var s = SCEN[i];
    var els = $$('.node', nodesEl), STEP = 680, START = 380;
    function finish() {
      statEl.textContent = s.code + ' · ' + s.ms + ' ms'; statEl.className = 'status ' + s.cls;
      line(s.ms, 'response', s.code, s.cls === 'ok' ? 'ok' : 'hl');
      if (s.tail) later(function () { line(s.tail.ms, s.tail.who, s.tail.t); }, 600);
      if (auto && visible) later(function () { run((cur + 1) % SCEN.length); }, 5200);
    }
    if (reduce) {
      els.forEach(function (e) { e.classList.add('is-done'); });
      s.nodes.forEach(function (n) { line(n.ms, n.who, n.t); });
      statEl.textContent = s.code + ' · ' + s.ms + ' ms'; statEl.className = 'status ' + s.cls;
      line(s.ms, 'response', s.code, s.cls === 'ok' ? 'ok' : 'hl');
      if (s.tail) line(s.tail.ms, s.tail.who, s.tail.t);
      return;
    }
    s.nodes.forEach(function (n, k) {
      later(function () {
        if (k > 0) els[k - 1].classList.replace('is-active', 'is-done') || els[k - 1].classList.add('is-done');
        els[k].classList.add('is-active');
        line(n.ms, n.who, n.t);
        if (k === s.nodes.length - 1) later(function () { els[k].classList.replace('is-active', 'is-done'); finish(); }, STEP * .7);
      }, START + k * STEP);
    });
  }
  $('#trReplay').addEventListener('click', function () { auto = false; run(cur); });
  if ('IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting;
      if (visible && !was && !started) { started = true; run(0); }
      else if (visible && !was && auto && statEl.classList.contains('ok') || visible && !was && auto && statEl.classList.contains('redir')) { run((cur + 1) % SCEN.length); }
      if (!visible) clearTimers();
    }, { threshold: 0.35 });
    var started = false;
    tio.observe($('#trace'));
  } else { visible = true; run(0); }
  build(0);

  /* ============================================================
     Smooth inertial scroll (desktop wheel) + anchors
     ============================================================ */
  var curY = window.scrollY, target = curY, running = false, OFFSET = 76;
  var maxScroll = function () { return Math.max(0, root.scrollHeight - window.innerHeight); };
  var clamp = function (v) { return Math.min(maxScroll(), Math.max(0, v)); };
  var go = null;
  if (fine && !reduce) {
    root.style.scrollBehavior = 'auto';
    var step = function () {
      var diff = target - curY;
      if (Math.abs(diff) < 0.4) { curY = target; window.scrollTo(0, curY); running = false; return; }
      curY += diff * 0.085; window.scrollTo(0, curY); requestAnimationFrame(step);
    };
    go = function (y) { target = clamp(y); if (!running) { running = true; curY = window.scrollY; requestAnimationFrame(step); } };
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || d.body.classList.contains('menu-open')) return;
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (!running) { curY = window.scrollY; target = curY; }
      go(target + dy * 0.95);
    }, { passive: false });
    window.addEventListener('scroll', function () { if (!running) { curY = target = window.scrollY; } }, { passive: true });
    window.addEventListener('resize', function () { target = clamp(target); });
    d.addEventListener('keydown', function (e) {
      var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return;
      var map = { ArrowDown: 80, ArrowUp: -80, PageDown: window.innerHeight * .85, PageUp: -window.innerHeight * .85, ' ': e.shiftKey ? -window.innerHeight * .85 : window.innerHeight * .85 };
      if (e.key in map && !(t === 'BUTTON' && e.key === ' ')) { e.preventDefault(); go((running ? target : window.scrollY) + map[e.key]); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); } else if (e.key === 'End') { e.preventDefault(); go(maxScroll()); }
    });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#') return;
    var el = d.getElementById(href.slice(1));
    if (!el) return;
    if (!go) return; /* native smooth scroll handles it */
    e.preventDefault();
    go(href === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY - OFFSET);
    history.replaceState(null, '', href);
  });

  /* ============================================================
     Cursor — quiet dot + lagging ring (desktop)
     ============================================================ */
  if (fine && !reduce) {
    var dot = d.createElement('div'), ring = d.createElement('div');
    dot.className = 'cur-dot'; ring.className = 'cur-ring';
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    d.body.appendChild(ring); d.body.appendChild(dot);
    root.classList.add('has-cursor');
    var mx = 0, my = 0, rx = 0, ry = 0, seen = false;
    d.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; rx = mx; ry = my; d.body.classList.add('cur-on'); }
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      var t = e.target;
      d.body.classList.toggle('cur-link', !!(t.closest && t.closest('a, button, .row__head')));
    }, { passive: true });
    d.addEventListener('pointerdown', function () { d.body.classList.add('cur-down'); });
    d.addEventListener('pointerup', function () { d.body.classList.remove('cur-down'); });
    root.addEventListener('pointerleave', function () { d.body.classList.remove('cur-on'); });
    root.addEventListener('pointerenter', function () { if (seen) d.body.classList.add('cur-on'); });
    (function follow() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      requestAnimationFrame(follow);
    })();
  }
})();
