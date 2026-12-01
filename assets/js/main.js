/* Amica Software Corporation — site interactions (no dependencies) */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Sample data used by the on-page demos. Safe to edit.
     ------------------------------------------------------------------ */
  const CONFIG = {
    currency: '$',
    sales: [              // sample baskets shown on the animated AmicaPay terminal
      { items: [['Flat white ×2', 7.0], ['Almond croissant', 4.5]] },
      { items: [['Linen shirt', 48.0], ['Tote bag', 16.0]] },
      { items: [['Pad thai', 12.5], ['Iced tea ×2', 6.0]] },
      { items: [['Tulips, bunch', 14.0], ['Gift wrap', 2.5]] },
    ],
    feed: [               // sample rows for the live dashboard preview
      ['Order #1042', 118.0], ['Invoice paid', 640.0], ['Booking', 45.0], ['Order #1043', 72.5], ['Refund', -18.0],
      ['Order #1044', 210.0], ['Invoice paid', 1250.0], ['Booking', 60.0], ['Order #1045', 34.9], ['Order #1046', 96.0],
    ],
  };

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const money = (n) => (n < 0 ? '− ' : '') + CONFIG.currency + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const whenVisible = (el, threshold = 0.2) => {
    const state = { visible: false };
    new IntersectionObserver(([e]) => (state.visible = e.isIntersecting), { threshold }).observe(el);
    return state;
  };

  const ICON = {
    nfc: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 8.32a7.43 7.43 0 0 1 0 7.36"/><path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58"/><path d="M12.91 4.1a15.91 15.91 0 0 1 .01 15.8"/><path d="M16.37 2a20.16 20.16 0 0 1 0 20"/></svg>',
    printer: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
  };

  /* ---------- Page ready ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Nav ---------- */
  const nav = $('[data-nav]');
  const burger = $('.burger');
  const root = document.documentElement;
  let lastY = 0;
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    burger?.setAttribute('aria-expanded', String(open));
    burger?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('.menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  addEventListener('resize', () => innerWidth > 860 && setMenu(false));
  addEventListener('scroll', () => {
    const y = scrollY;
    nav?.classList.toggle('is-scrolled', y > 8);
    if (!root.classList.contains('menu-open')) nav?.classList.toggle('is-hidden', y > lastY && y > 420);
    lastY = y;
  }, { passive: true });

  /* ---------- Headings rise word by word; small labels "decode" into place ---------- */
  $$('.h2[data-reveal]').forEach((h) => {
    if (h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--w:${i}"><span>${w}</span></span>`).join(' ');
    h.classList.add('words');
  });
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+';
  const scramble = (el) => {
    const final = el.textContent;
    const total = 16;
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const done = (frame / total) * final.length;
      el.textContent = final.split('').map((c, i) => (c === ' ' || i < done ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');
      if (frame >= total) { clearInterval(id); el.textContent = final; }
    }, 34);
  };

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (!reduce && e.target.matches('.eyebrow')) scramble(e.target);
      revealIO.unobserve(e.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach((el) => (reduce ? el.classList.add('in') : revealIO.observe(el)));

  /* ---------- Product window: a real interface, shown at four stages of a project ---------- */
  const staticRows = '<li><time>09:12</time><em>Order #1042</em><b>$118.00</b></li><li><time>09:08</time><em>Invoice paid</em><b>$640.00</b></li><li><time>09:01</time><em>Booking</em><b>$45.00</b></li>';
  const uiMarkup = (live) => `
    <div class="ui">
      <aside class="ui__side"><b class="ui__brand"><i></i>Your Business</b><span class="on">Overview</span><span>Orders</span><span>Inventory</span><span>Customers</span><span>Reports</span></aside>
      <div class="ui__main">
        <div class="ui__top"><strong>Overview</strong><span class="ui__chip">Today</span><span class="ui__chip"><i></i>${live ? 'Live' : 'Preview'}</span></div>
        <div class="ui__kpis">
          <div class="ui__kpi${live ? '' : ' is-sel'}"><small>Revenue</small><b${live ? ' data-dash-total' : ''}>$12,840.50</b><em>8.2% up on yesterday</em></div>
          <div class="ui__kpi"><small>Orders</small><b${live ? ' data-dash-count' : ''}>86</b><em>12 in the last hour</em></div>
          <div class="ui__kpi"><small>Low stock</small><b>4 items</b><em>Reorder suggested</em></div>
        </div>
        <div class="ui__card"><small>Sales by hour</small><div class="ui__bars">${[22, 40, 64, 48, 58, 90, 100, 66, 44, 56, 78, 36].map((h, i) => `<span style="--h:${h}%;--i:${i}"></span>`).join('')}</div></div>
        <div class="ui__card"><small>Recent activity</small><ul class="ui__feed"${live ? ' data-dash-feed' : ''}>${live ? '' : staticRows}</ul></div>
      </div>
    </div>`;
  const CODE = [
    '<span class="k">export function</span> <span class="t">Dashboard</span>({ branch }: Props) {',
    '  <span class="k">const</span> sales = useSales(branch, { live: <span class="k">true</span> });',
    '  <span class="k">const</span> lowStock = useStock(branch).filter(isLow);',
    '',
    '  <span class="k">return</span> (',
    '    &lt;<span class="t">Page</span> title=<span class="s">"Overview"</span>&gt;',
    '      &lt;<span class="t">Kpi</span> label=<span class="s">"Revenue"</span> value={sales.total} /&gt;',
    '      &lt;<span class="t">Kpi</span> label=<span class="s">"Orders"</span> value={sales.count} /&gt;',
    '      &lt;<span class="t">Kpi</span> label=<span class="s">"Low stock"</span> value={lowStock.length} /&gt;',
    '      &lt;<span class="t">SalesChart</span> data={sales.byHour} /&gt;',
    '      &lt;<span class="t">ActivityTable</span> rows={sales.recent} /&gt;',
    '    &lt;/<span class="t">Page</span>&gt;',
    '  );',
    '}',
  ];
  const appMarkup = () => `
    <div class="app" aria-hidden="true">
      <div class="app__bar"><i></i><i></i><i></i><div class="app__title"><span class="t-brief">Project brief</span><span class="t-design">Dashboard — Design review</span><span class="t-build">Dashboard.tsx</span><span class="t-live">app.yourbusiness.com</span></div></div>
      <div class="app__body">
        <div class="app__pane app__pane--brief">
          <div class="doc">
            <aside class="doc__side"><small>Contents</small><span class="on">Goals</span><span>Users</span><span>Must-haves</span><span>Timeline</span></aside>
            <div class="doc__main">
              <small>Project brief · Draft 2</small>
              <h4>Inventory and sales system</h4>
              <p>One place to see stock, sales and orders across every branch.</p>
              <ul class="doc__list">
                <li class="ok">Track stock across three branches</li>
                <li class="ok">Live sales dashboard for owners</li>
                <li class="ok">Low-stock alerts by email</li>
                <li>Export reports to accounting</li>
              </ul>
              <div class="doc__note"><i>MR</i><span><b>Maria R.</b>Can cashiers see only their own branch?</span></div>
            </div>
          </div>
        </div>
        <div class="app__pane app__pane--design">
          <div class="dz">
            <aside class="dz__side"><small>Layers</small><span>Sidebar</span><span class="on">KPI cards</span><span>Sales chart</span><span>Activity table</span></aside>
            <div class="dz__canvas"><div class="dz__board">${uiMarkup(false)}</div></div>
          </div>
        </div>
        <div class="app__pane app__pane--build">
          <div class="code">
            <div class="code__tabs"><span class="on">Dashboard.tsx</span><span>orders.ts</span><span>stock.test.ts</span></div>
            <div class="code__body">${CODE.map((l) => `<div>${l}</div>`).join('')}</div>
            <div class="code__term"><span>Types checked</span><span>Tests passed</span><span>Deployed to staging</span></div>
          </div>
        </div>
        <div class="app__pane app__pane--live" data-dash>${uiMarkup(true)}</div>
      </div>
    </div>`;
  $$('[data-build]').forEach((stage) => stage.insertAdjacentHTML('beforeend', appMarkup()));

  /* ---------- AmicaPay demo: the real checkout screens ---------- */
  const posStatus = '<div class="scr__status"><span data-pos-clock></span><span>4G · 86%</span></div>';
  const posMarkup = () => `
    <div class="pos" aria-hidden="true">
      <div class="pos__screen">
        <div class="scr scr--amount">
          ${posStatus}
          <div class="scr__title">New sale<small>Counter 1</small></div>
          <ul class="scr__items" data-pos-items></ul>
          <div class="scr__sum"><div><span>Items</span><span>2</span></div><div><span>Total</span><span data-pos-amount></span></div></div>
          <div class="scr__btn">Charge <span data-pos-amount></span></div>
        </div>
        <div class="scr scr--tap">
          ${posStatus}
          <div class="scr__title">Collect payment<small>Step 2 of 2</small></div>
          <div class="scr__due"><small>Amount due</small><div class="scr__amount" data-pos-amount></div></div>
          <div class="scr__seg"><span class="on">Tap</span><span>Insert</span><span>QR</span></div>
          <div class="scr__nfc"><i></i><i></i>${ICON.nfc}</div>
          <div class="scr__hint">Hold card or phone near the screen</div>
          <div class="scr__small">Waiting for customer</div>
        </div>
        <div class="scr scr--ok">
          ${posStatus}
          <svg class="scr__check" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><path d="M15 24.5l6.2 6.2L33.5 18"/></svg>
          <div class="scr__hint">Payment approved</div>
          <div class="scr__amount" data-pos-amount></div>
          <div class="scr__meta"><div><span>Method</span><span>Contactless ·· 4821</span></div><div><span>Sale</span><span data-pos-stamp></span></div><div><span>Time</span><span data-pos-clock></span></div></div>
          <ul data-pos-ritems hidden></ul>
          <div class="scr__print"><p><span class="p-a">Printing receipt</span><span class="p-b">Receipt printed</span></p><div class="scr__bar"><i></i></div></div>
        </div>
      </div>
    </div>`;

  let saleNo = 420;
  const fillSale = (stage, sale) => {
    const total = sale.items.reduce((s, i) => s + i[1], 0);
    saleNo += 1;
    $$('[data-pos-amount]', stage).forEach((el) => (el.textContent = money(total)));
    $$('[data-pos-clock]', stage).forEach((el) => (el.textContent = clock()));
    const rows = sale.items.map(([n, p]) => `<li><span>${n}</span><span>${p.toFixed(2)}</span></li>`).join('');
    $('[data-pos-items]', stage).innerHTML = rows;
    $('[data-pos-ritems]', stage).innerHTML = rows;
    $('[data-pos-stamp]', stage).textContent = '#0' + saleNo;
  };
  const setPos = (stage, state) => { // amount → tap → ok → print
    stage.classList.remove('is-torn');
    stage.dataset.state = state === 'print' ? 'ok' : state;
    stage.classList.toggle('is-printing', state === 'print');
  };

  $$('[data-pos]').forEach((stage) => {
    stage.insertAdjacentHTML('beforeend', posMarkup());
    fillSale(stage, CONFIG.sales[0]);
    if (stage.dataset.pos !== 'auto') { setPos(stage, 'amount'); return; }
    if (reduce) { setPos(stage, 'print'); return; }
    const seen = whenVisible(stage);
    let i = 0;
    (async () => {
      for (;;) {
        while (!seen.visible || document.hidden) await wait(400);
        fillSale(stage, CONFIG.sales[i++ % CONFIG.sales.length]);
        setPos(stage, 'amount'); await wait(1900);
        setPos(stage, 'tap'); await wait(2000);
        setPos(stage, 'ok'); await wait(650);
        setPos(stage, 'print'); await wait(3500);
        stage.classList.add('is-torn'); await wait(850);
        stage.classList.remove('is-printing', 'is-torn');
      }
    })();
  });

  /* ---------- Scroll tour: the pinned demo follows the story ---------- */
  $$('[data-tour]').forEach((tour) => {
    const stage = $('.stage', tour);
    const steps = $$('[data-step]', tour);
    const bar = $('.tour__bar i', tour);
    const num = $('[data-tour-n]', tour);
    const desktop = matchMedia('(min-width: 901px)');
    const apply = (state) => (stage.hasAttribute('data-pos') ? setPos(stage, state) : (stage.dataset.state = state));
    let current = -1;
    let autoTimer;

    const go = (idx) => {
      if (idx === current) return;
      current = idx;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === idx));
      apply(steps[idx].dataset.step);
      if (bar) bar.style.transform = `scaleX(${(idx + 1) / steps.length})`;
      if (num) num.textContent = `0${idx + 1} / 0${steps.length}`;
    };
    const stepIO = new IntersectionObserver((entries) => {
      if (!desktop.matches) return;
      entries.forEach((e) => e.isIntersecting && go(steps.indexOf(e.target)));
    }, { rootMargin: '-48% 0px -48% 0px' });
    steps.forEach((s) => stepIO.observe(s));
    // On small screens the demo isn't pinned, so it plays through the steps by itself.
    new IntersectionObserver(([e]) => {
      clearInterval(autoTimer);
      if (desktop.matches || !e.isIntersecting || reduce) return;
      autoTimer = setInterval(() => go((current + 1) % steps.length), 2400);
    }, { threshold: 0.3 }).observe(stage);
    go(0);
  });

  /* ---------- Expanding panels ---------- */
  $$('[data-panels]').forEach((group) => {
    const panels = $$('.panel', group);
    const activate = (p) => panels.forEach((x) => x.classList.toggle('is-active', x === p));
    panels.forEach((p) => {
      p.addEventListener('mouseenter', () => activate(p));
      p.addEventListener('focus', () => activate(p));
      p.addEventListener('click', () => activate(p));
    });
  });

  /* ---------- Status pill ---------- */
  $$('[data-status]').forEach((pill) => {
    if (reduce) return;
    const label = $('span', pill);
    const texts = pill.dataset.status.split('|');
    let on = false;
    setInterval(async () => {
      pill.classList.add('is-swap');
      await wait(260);
      on = !on;
      pill.classList.toggle('is-on', on);
      label.textContent = texts[+on];
      pill.classList.remove('is-swap');
    }, 3200);
  });

  /* ---------- Live dashboard preview ---------- */
  $$('[data-dash]').forEach((dash) => {
    const feed = $('[data-dash-feed]', dash);
    const totalEl = $('[data-dash-total]', dash);
    const countEl = $('[data-dash-count]', dash);
    let total = 12840.5;
    let count = 86;
    let k = 3;
    const row = ([label, amount], isNew) => `<li${isNew ? ' class="new"' : ''}><time>${clock()}</time><em>${label}</em><b>${money(amount)}</b></li>`;
    feed.innerHTML = CONFIG.feed.slice(0, 3).map((r) => row(r, false)).join('');
    totalEl.textContent = money(total);
    countEl.textContent = count;
    if (reduce) return;
    const seen = whenVisible(dash, 0.3);
    setInterval(() => {
      if (!seen.visible || document.hidden) return;
      const r = CONFIG.feed[k++ % CONFIG.feed.length];
      feed.insertAdjacentHTML('afterbegin', row(r, true));
      if (feed.children.length > 4) feed.lastElementChild.remove();
      const from = total;
      total += r[1];
      countEl.textContent = ++count;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 600);
        totalEl.textContent = money(from + (total - from) * p);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 2600);
  });

  /* ---------- FAQ ---------- */
  $$('.faq__q').forEach((q) => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') === 'true';
    $$('.faq__q', q.closest('.faq')).forEach((x) => x.setAttribute('aria-expanded', 'false'));
    q.setAttribute('aria-expanded', String(!open));
  }));

  /* ---------- Contact form (front-end only: wire it to your backend) ---------- */
  $$('[data-form]').forEach((holder) => {
    const form = $('form', holder);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.closest('.field').classList.toggle('is-bad', bad);
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) return;
      const data = new FormData(form);
      const set = (k, v) => { const el = $(`[data-slip="${k}"]`, holder); if (el) el.textContent = v; };
      set('name', data.get('name'));
      set('company', data.get('company'));
      set('need', data.getAll('need').join(', ') || 'Not sure yet');
      set('date', new Date().toLocaleDateString('en-GB') + ' ' + clock());
      holder.classList.add('is-sent');
      holder.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    $$('input, select', form).forEach((f) => f.addEventListener('input', () => f.closest('.field')?.classList.remove('is-bad')));
  });

  /* ---------- Scroll progress line ---------- */
  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const setProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', setProgress, { passive: true });
  addEventListener('resize', setProgress);
  setProgress();

  /* ---------- Pointer-driven touches (desktop only) ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    // buttons lean slightly toward the cursor
    $$('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`;
      });
      btn.addEventListener('pointerleave', () => (btn.style.transform = ''));
    });
    // the product window tilts a few degrees with the cursor
    $$('.stage--build').forEach((stage) => {
      const app = $('.app', stage);
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        app.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
        app.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -6 + 'deg');
      });
      stage.addEventListener('pointerleave', () => { app.style.setProperty('--ry', '0deg'); app.style.setProperty('--rx', '0deg'); });
    });
  }

  /* ---------- Typed, rotating text (hero headline) ---------- */
  $$('[data-type]').forEach((el) => {
    const lines = el.dataset.type.split('|');
    if (reduce) return;
    const seen = whenVisible(el, 0);
    (async () => {
      await wait(3200);
      for (let i = 1; ; i = (i + 1) % lines.length) {
        while (!seen.visible || document.hidden) await wait(400);
        for (let n = el.textContent.length; n >= 0; n--) { el.textContent = el.textContent.slice(0, n); await wait(38); }
        await wait(260);
        for (let n = 1; n <= lines[i].length; n++) { el.textContent = lines[i].slice(0, n); await wait(70); }
        await wait(2600);
      }
    })();
  });

  /* ---------- Animated engineering grid behind the hero sections ---------- */
  $$('[data-techbg]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    const C = canvas.dataset.techbg === 'dark'
      ? { line: '#0A3F74', major: '#0F4A85', mark: '#2A6AAA', text: '#4585C4', pulse: '#CCEEF0', cell: '#0A4079' }
      : { line: '#EEF2F7', major: '#E2E8F0', mark: '#C3CEDB', text: '#A9B7C8', pulse: '#018797', cell: '#CCEEF0' };
    const G = 56;                       // grid size in px
    const LABELS = ['200 OK', 'GET /api/orders', 'deploy ✓', 'main', 'v2.4.1', 'build passed', 'POST /sales', '0x3F', 'tests ✓', 'npm run build', 'SELECT * FROM stock', '12ms'];
    let w = 0, h = 0, pulses = [], labels = [], pointer = null, last = 0, raf = 0, visible = false;

    const spawn = (p = {}) => {
      const horizontal = Math.random() < 0.6;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const len = 26 + Math.random() * 44;
      p.h = horizontal; p.dir = dir; p.len = len; p.speed = 50 + Math.random() * 90;
      if (horizontal) { p.y = Math.round((Math.random() * h) / G) * G; p.x = dir > 0 ? -len - Math.random() * w * 0.5 : w + len + Math.random() * w * 0.5; }
      else { p.x = Math.round((Math.random() * w) / G) * G; p.y = dir > 0 ? -len - Math.random() * h * 0.5 : h + len + Math.random() * h * 0.5; }
      return p;
    };
    const draw = (dt) => {
      ctx.clearRect(0, 0, w, h);
      if (pointer) { ctx.fillStyle = C.cell; ctx.fillRect(Math.floor(pointer.x / G) * G, Math.floor(pointer.y / G) * G, G, G); }
      ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += G, i++) { ctx.strokeStyle = i % 4 ? C.line : C.major; ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
      for (let y = 0, i = 0; y <= h; y += G, i++) { ctx.strokeStyle = i % 4 ? C.line : C.major; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
      ctx.strokeStyle = C.mark;
      for (let x = 0; x <= w; x += G * 4) for (let y = 0; y <= h; y += G * 4) { ctx.beginPath(); ctx.moveTo(x - 5, y + 0.5); ctx.lineTo(x + 6, y + 0.5); ctx.moveTo(x + 0.5, y - 5); ctx.lineTo(x + 0.5, y + 6); ctx.stroke(); }
      ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
      labels.forEach((l) => { l.hot = Math.max(0, l.hot - dt); ctx.fillStyle = l.hot > 0 ? C.pulse : C.text; ctx.fillText(l.t, l.x, l.y); });
      ctx.fillStyle = C.pulse;
      pulses.forEach((p) => {
        if (p.h) { p.x += p.dir * p.speed * dt; ctx.fillRect(p.dir > 0 ? p.x - p.len : p.x, p.y - 0.5, p.len, 2); ctx.fillRect(p.x - 2, p.y - 2, 5, 5); if (p.x < -p.len * 2 || p.x > w + p.len * 2) spawn(p); }
        else { p.y += p.dir * p.speed * dt; ctx.fillRect(p.x - 0.5, p.dir > 0 ? p.y - p.len : p.y, 2, p.len); ctx.fillRect(p.x - 2, p.y - 2, 5, 5); if (p.y < -p.len * 2 || p.y > h + p.len * 2) spawn(p); }
      });
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pulses = Array.from({ length: Math.max(5, Math.round(w / 170)) }, () => spawn());
      labels = Array.from({ length: Math.max(3, Math.round((w * h) / 190000)) }, (_, i) => ({ x: (2 + Math.floor(Math.random() * Math.max(1, w / G - 6))) * G + 8, y: (1 + Math.floor(Math.random() * Math.max(1, h / G - 2))) * G - 8, t: LABELS[(i * 5 + 3) % LABELS.length], hot: 0 }));
      draw(0);
    };
    const loop = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      draw(dt);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    new ResizeObserver(resize).observe(host);
    if (reduce) return;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }).observe(canvas);
    setInterval(() => { if (visible && labels.length) labels[Math.floor(Math.random() * labels.length)].hot = 1.4; }, 1700);
    host.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    host.addEventListener('pointerleave', () => (pointer = null));
  });
  /* ---------- Videos load and play only while they are on screen; phones and reduced motion keep the poster ---------- */
  $$('video[data-src]').forEach((v) => {
    const background = !!v.closest('.bg');
    if (reduce || (background && matchMedia('(max-width: 700px)').matches)) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.15 }).observe(v);
  });
  $$('.bg--zoom').forEach((b) => new IntersectionObserver(([e], io) => { if (e.isIntersecting) { b.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 }).observe(b));
})();
