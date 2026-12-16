(function () {
  'use strict';
  var d = document, root = d.documentElement;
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

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  function setMenu(open) {
    d.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!d.body.classList.contains('menu-open')); });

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
  $('#copyBtn').addEventListener('click', function () {
    var done = function () { toast(lang === 'fa' ? 'ایمیل کپی شد' : 'Email copied'); };
    function fallback() {
      var t = d.createElement('textarea'); t.value = EMAIL; t.style.cssText = 'position:fixed;opacity:0'; d.body.appendChild(t); t.select();
      try { d.execCommand('copy'); done(); } catch (e) {} d.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, fallback); else fallback();
  });

  /* ---------- Tabs (projects, experience) ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    if (list.classList.contains('tabs')) return; /* trace tabs are handled below */
    var tabs = $$('[role="tab"]', list);
    function sel(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        var p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.classList.toggle('is-on', on);
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); e.stopPropagation();
          sel(tabs[(i + (e.key === 'ArrowDown' ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
  });
  function selectCase(id) { var t = d.getElementById('tab-' + id); if (t) t.click(); }

  /* ============================================================
     The map: stations, camera, wires
     ============================================================ */
  var world = $('#world'), grid = $('#bgGrid'), wireG = $('#wireG'), packet = $('#packet');
  var sts = $$('.station'), N = sts.length;
  var HASH = ['', 'work', 'trace', 'about', 'experience', 'contact'];
  var ROUTE = ['/', '/work', '/trace', '/about', '/experience', '/contact'];
  var routeEl = $('#route'), railLis = $$('#rail li'), navLinks = $$('#nav a');
  var prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), mapBtn = $('#mapBtn');
  var W = 0, H = 0, P = [], C = [], portrait = false, fitS = .14, ovC = [0, 0], paths = [], lens = [];
  var cam = { x: 0, y: 0, s: 1 }, cur = 0, busy = false, overview = false;

  for (var pi = 0; pi < N - 1; pi++) {
    var pe = d.createElementNS('http://www.w3.org/2000/svg', 'path'); wireG.appendChild(pe); paths.push(pe);
  }

  function apply() {
    var tx = W / 2 - cam.s * cam.x, ty = H / 2 - cam.s * cam.y;
    world.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + cam.s.toFixed(4) + ')';
    grid.style.setProperty('--gx', ((tx * .5) % 32).toFixed(1) + 'px');
    grid.style.setProperty('--gy', ((ty * .5) % 32).toFixed(1) + 'px');
  }
  function snap() {
    if (overview) { cam.x = ovC[0]; cam.y = ovC[1]; cam.s = fitS; } else { cam.x = C[cur][0]; cam.y = C[cur][1]; cam.s = 1; }
    apply();
  }
  function layout() {
    W = window.innerWidth; H = window.innerHeight; portrait = H > W * 1.05;
    var U = portrait
      ? [[0, 0], [.16, 1.34], [-.12, 2.68], [.14, 4.02], [-.1, 5.36], [.12, 6.7]]
      : [[0, 0], [1.32, .6], [2.64, -.14], [3.96, .56], [5.28, -.1], [6.6, .5]];
    P = U.map(function (u) { return [Math.round(u[0] * W), Math.round(u[1] * H)]; });
    C = P.map(function (p) { return [p[0] + W / 2, p[1] + H / 2]; });
    sts.forEach(function (s, i) { s.style.width = W + 'px'; s.style.height = H + 'px'; s.style.left = P[i][0] + 'px'; s.style.top = P[i][1] + 'px'; });
    for (var i = 0; i < N - 1; i++) {
      var x1, y1, x2, y2, c1, c2;
      if (!portrait) {
        x1 = P[i][0] + W; y1 = P[i][1] + H / 2; x2 = P[i + 1][0]; y2 = P[i + 1][1] + H / 2;
        var dx = (x2 - x1) * .5; c1 = [x1 + dx, y1]; c2 = [x2 - dx, y2];
      } else {
        x1 = P[i][0] + W / 2; y1 = P[i][1] + H; x2 = P[i + 1][0] + W / 2; y2 = P[i + 1][1];
        var dy = (y2 - y1) * .5; c1 = [x1, y1 + dy]; c2 = [x2, y2 - dy];
      }
      paths[i].setAttribute('d', 'M' + x1 + ' ' + y1 + 'C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + x2 + ' ' + y2);
      lens[i] = paths[i].getTotalLength();
    }
    var minX = Math.min.apply(null, P.map(function (p) { return p[0]; })), maxX = Math.max.apply(null, P.map(function (p) { return p[0]; })) + W;
    var minY = Math.min.apply(null, P.map(function (p) { return p[1]; })), maxY = Math.max.apply(null, P.map(function (p) { return p[1]; })) + H;
    fitS = Math.min(W * .9 / (maxX - minX), H * .76 / (maxY - minY));
    ovC = [(minX + maxX) / 2, (minY + maxY) / 2];
    world.style.setProperty('--kov', (1 / fitS).toFixed(3));
    if (!busy) snap();
  }

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------- Active station: HUD, nav, inert, theme, trace ---------- */
  var traceKick = 0, onTrace = false;
  function setActive(i, noHash) {
    cur = i;
    sts.forEach(function (s, k) {
      s.classList.toggle('is-active', k === i);
      if (k === i) s.removeAttribute('inert'); else s.setAttribute('inert', '');
    });
    root.classList.toggle('st-inv', i === N - 1 && !overview);
    routeEl.innerHTML = '<span class="v">GET</span> ' + ROUTE[i] + '<span class="ok">200 OK</span>';
    railLis.forEach(function (li, k) { li.classList.toggle('is-cur', k === i); li.classList.toggle('is-done', k < i); });
    navLinks.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    prevBtn.disabled = i === 0; nextBtn.disabled = i === N - 1;
    if (!noHash) { try { history.replaceState(null, '', HASH[i] ? '#' + HASH[i] : location.pathname + location.search); } catch (e) {} }
    clearTimeout(traceKick);
    onTrace = i === 2;
    if (onTrace) traceKick = setTimeout(function () { run(scen); }, reduce ? 0 : 900); else clearTimers();
  }

  function setOverviewUI(on) {
    overview = on; world.classList.toggle('is-overview', on);
    root.classList.toggle('st-inv', !on && cur === N - 1);
    mapBtn.setAttribute('aria-pressed', String(on));
    if (on) { sts.forEach(function (s) { s.removeAttribute('inert'); }); }
  }

  /* ---------- Flight ---------- */
  function fly(to, o) {
    o = o || {};
    var toOv = !!o.overview, fromOv = overview;
    if (busy) return;
    if (!toOv && to === cur && !fromOv) return;
    var tc = toOv ? ovC : C[to], ts = toOv ? fitS : 1;
    var from = { x: cam.x, y: cam.y, s: cam.s };
    var dist = toOv ? 0 : Math.abs(to - cur);
    var amp = (toOv || fromOv) ? 0 : (dist > 1 ? .56 : .36);
    var dur = reduce ? 0 : ((toOv || fromOv) ? 1100 : (dist > 1 ? 1900 : 1350));
    var adj = !toOv && !fromOv && dist === 1, fwd = to > cur, wi = adj ? Math.min(cur, to) : -1;
    var swapped = false, t0 = performance.now();
    busy = true; d.body.classList.add('is-flying'); root.classList.add('used');
    if (toOv) setOverviewUI(true);
    if (fromOv) setOverviewUI(false);
    function done() {
      cam.x = tc[0]; cam.y = tc[1]; cam.s = ts; apply();
      packet.classList.remove('on'); busy = false; d.body.classList.remove('is-flying');
      if (!toOv && !swapped) setActive(to);
      guard = true; lastWheel = performance.now();
    }
    function frame(now) {
      var t = dur ? Math.min(1, (now - t0) / dur) : 1, e = ease(t);
      cam.x = from.x + (tc[0] - from.x) * e; cam.y = from.y + (tc[1] - from.y) * e;
      cam.s = (from.s + (ts - from.s) * e) * (1 - amp * Math.sin(Math.PI * t));
      apply();
      if (adj) {
        var pt = paths[wi].getPointAtLength((fwd ? e : 1 - e) * lens[wi]);
        packet.setAttribute('cx', pt.x); packet.setAttribute('cy', pt.y); packet.classList.add('on');
      }
      if (!swapped && t >= .5 && !toOv) { swapped = true; setActive(to); }
      if (t < 1) requestAnimationFrame(frame); else done();
    }
    requestAnimationFrame(frame);
  }
  function toggleOverview() { if (busy) return; if (overview) fly(cur); else fly(cur, { overview: true }); }

  function nudge(dir) {
    if (busy || reduce) return; busy = true;
    var t0 = performance.now();
    (function f(now) {
      var t = Math.min(1, (now - t0) / 460), o = Math.sin(Math.PI * t) * 24 * dir;
      cam.x = C[cur][0] + (portrait ? 0 : o); cam.y = C[cur][1] + (portrait ? o : 0); apply();
      if (t < 1) requestAnimationFrame(f); else { cam.x = C[cur][0]; cam.y = C[cur][1]; apply(); busy = false; }
    })(t0);
  }
  function step(dir) {
    if (busy) return;
    if (overview) { fly(cur); return; }
    var to = Math.max(0, Math.min(N - 1, cur + dir));
    if (to === cur) { nudge(dir); return; }
    root.classList.add('used'); fly(to);
  }

  /* ---------- Input: click / wheel / keys / touch ---------- */
  d.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-go]');
    if (!g) return;
    e.preventDefault();
    var i = +g.getAttribute('data-go');
    var cs = g.getAttribute('data-case'); if (cs) selectCase(cs);
    setMenu(false);
    if (busy) return;
    if (i === cur && overview) fly(i); else fly(i);
  });
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });
  mapBtn.addEventListener('click', toggleOverview);

  function bodyOf(el) { while (el && el !== d.body) { if (el.classList && el.classList.contains('station__body')) return el; el = el.parentNode; } return null; }
  var lastWheel = 0, guard = false;
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || d.body.classList.contains('menu-open')) return;
    var now = performance.now(), gap = now - lastWheel; lastWheel = now;
    var dom = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dom) < 4) return;
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      var b = bodyOf(e.target);
      if (b && b.scrollHeight > b.clientHeight + 2) {
        if (dom > 0 && b.scrollTop + b.clientHeight < b.scrollHeight - 2) return;
        if (dom < 0 && b.scrollTop > 2) return;
      }
    }
    if (busy) { guard = true; return; }
    if (guard && gap < 120) return;
    guard = false;
    if (Math.abs(dom) < 14) return;
    step(dom > 0 ? 1 : -1); guard = true;
  }, { passive: true });

  d.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    var tn = e.target && e.target.tagName, k = e.key;
    if (tn === 'INPUT' || tn === 'TEXTAREA') return;
    if (k === 'Escape') { if (d.body.classList.contains('menu-open')) setMenu(false); else if (overview) fly(cur); return; }
    if ((k === ' ' || k === 'Enter') && (tn === 'BUTTON' || tn === 'A')) return;
    if (k === 'm' || k === 'M') { toggleOverview(); return; }
    if (k === 'Home') { e.preventDefault(); fly(0); return; }
    if (k === 'End') { e.preventDefault(); fly(N - 1); return; }
    var dir = 0, vertical = false;
    if (k === 'ArrowRight') dir = 1; else if (k === 'ArrowLeft') dir = -1;
    else if (k === 'ArrowDown' || k === 'PageDown' || k === ' ') { dir = 1; vertical = true; }
    else if (k === 'ArrowUp' || k === 'PageUp') { dir = -1; vertical = true; }
    if (!dir) return;
    e.preventDefault();
    if (vertical && !overview) {
      var b = $('.station.is-active .station__body');
      if (b && b.scrollHeight > b.clientHeight + 2 &&
          ((dir > 0 && b.scrollTop + b.clientHeight < b.scrollHeight - 2) || (dir < 0 && b.scrollTop > 2))) {
        b.scrollBy({ top: dir * b.clientHeight * .8, behavior: reduce ? 'auto' : 'smooth' }); return;
      }
    }
    step(dir);
  });

  var tsx = 0, tsy = 0, tst = 0, atTop = true, atBot = true, tHS = false;
  d.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    var t = e.touches[0]; tsx = t.clientX; tsy = t.clientY; tst = Date.now();
    var b = bodyOf(e.target);
    atTop = !b || b.scrollTop <= 2; atBot = !b || b.scrollTop + b.clientHeight >= b.scrollHeight - 2;
    tHS = !!(e.target.closest && e.target.closest('.md__list'));
  }, { passive: true });
  d.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0], dx = t.clientX - tsx, dy = t.clientY - tsy, ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) < 56 || Date.now() - tst > 900) return;
    if (ay > ax) { if (dy < 0 ? !atBot : !atTop) return; step(dy < 0 ? 1 : -1); }
    else { if (tHS) return; step(dx < 0 ? 1 : -1); }
  }, { passive: true });

  window.addEventListener('hashchange', function () {
    var i = HASH.indexOf(location.hash.slice(1)); if (i >= 0 && i !== cur && !busy) fly(i);
  });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(layout, 80); });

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
    { tab: 'HAMSUO', verb: 'POST', path: '/api/rides/<id>/offers/', code: '201 Created', cls: 'ok', ms: 38, id: 'hamsuo',
      desc: { en: 'A driver answers a ride request with a price: the offer is validated against his daily quota, stored, and pushed to the passenger in real time over WebSocket.',
              fa: 'راننده برای درخواست سفر پیشنهاد قیمت می‌دهد: پیشنهاد با سهمیه روزانه او سنجیده و ذخیره می‌شود و از طریق WebSocket بلافاصله به مسافر می‌رسد.' },
      nodes: [
        { n: 'Driver app', s: 'price offer', ms: 0, who: 'client', t: 'POST /api/rides/42/offers/' },
        { n: 'Django · DRF', s: 'auth · daily quota', ms: 8, who: 'drf', t: 'token ok · quota available' },
        { n: 'PostgreSQL · PostGIS', s: 'offer stored · distance check', ms: 21, who: 'postgres', t: 'COMMIT · offer saved' },
        { n: 'Redis · Channels', s: 'channel layer', ms: 29, who: 'channels', t: 'group_send ride_42' },
        { n: 'Passenger', s: 'WebSocket push', ms: 36, who: 'ws', t: 'new offer received live' }
      ] }
  ];

  var tabsEl = $('.tabs'), nodesEl = $('#trNodes'), logEl = $('#trLog'), statEl = $('#trStatus'), pathEl = $('#trPath'), descEl = $('#trDesc'), linkEl = $('#trLink'), verbEl = $('.trace__req .verb');
  var scen = 0, timers = [], auto = true;
  SCEN.forEach(function (s, i) {
    var b = d.createElement('button'); b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = s.tab;
    b.addEventListener('click', function () { auto = false; run(i); });
    tabsEl.appendChild(b);
  });
  function updateDesc() { descEl.textContent = SCEN[scen].desc[lang]; }
  function pad(s, n) { while (s.length < n) s += ' '; return s; }
  function line(ms, who, text, cls) {
    var t = '+' + ('000' + ms).slice(-3) + 'ms';
    logEl.innerHTML += '<span class="t">' + t + '</span>  <span class="who">' + pad(who, 9) + '</span>' + (cls ? '<span class="' + cls + '">' + text + '</span>' : text) + '\n';
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function build(i) {
    scen = i; var s = SCEN[i];
    $$('.tab', tabsEl).forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
    verbEl.textContent = s.verb; pathEl.textContent = s.path;
    statEl.textContent = '…'; statEl.className = 'status';
    linkEl.setAttribute('data-case', s.id);
    updateDesc(); logEl.innerHTML = '';
    nodesEl.style.setProperty('--n', s.nodes.length);
    nodesEl.innerHTML = s.nodes.map(function (n) {
      return '<li class="node"><span class="node__line"><i></i></span><span class="node__n">' + n.n + '</span><span class="node__s">' + n.s + '</span>' + (n.async ? '<span class="node__async">async</span>' : '') + '</li>';
    }).join('');
  }
  function run(i) {
    clearTimers(); build(i); var s = SCEN[i];
    var els = $$('.node', nodesEl), STEP = 680, START = 300;
    function finish() {
      statEl.textContent = s.code + ' · ' + s.ms + ' ms'; statEl.className = 'status ' + s.cls;
      line(s.ms, 'response', s.code, s.cls === 'ok' ? 'ok' : 'hl');
      if (s.tail) later(function () { line(s.tail.ms, s.tail.who, s.tail.t); }, 600);
      if (auto && onTrace) later(function () { run((scen + 1) % SCEN.length); }, 5200);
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
        if (k > 0) { els[k - 1].classList.remove('is-active'); els[k - 1].classList.add('is-done'); }
        els[k].classList.add('is-active');
        line(n.ms, n.who, n.t);
        if (k === s.nodes.length - 1) later(function () { els[k].classList.remove('is-active'); els[k].classList.add('is-done'); finish(); }, STEP * .7);
      }, START + k * STEP);
    });
  }
  $('#trReplay').addEventListener('click', function () { auto = false; run(scen); });
  build(0);

  /* ---------- Cursor: quiet dot + lagging ring (desktop) ---------- */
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
      d.body.classList.toggle('cur-link', !!(t.closest && t.closest('a, button, [role="tab"], .station__tag')));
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

  /* ---------- Boot ---------- */
  layout();
  var start = Math.max(0, HASH.indexOf(location.hash.slice(1)));
  cur = start; snap();
  sts.forEach(function (s, k) { if (k !== start) s.setAttribute('inert', ''); });
  setTimeout(function () { setActive(start, true); }, 80);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { layout(); });
})();
