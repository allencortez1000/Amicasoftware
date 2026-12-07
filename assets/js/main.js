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
    feed: [               // sample rows for the live dashboard preview: label, amount, branch, status
      ['#1042 · Flat white ×2, croissant', 118.0, 'Main', 'paid'], ['#1041 · Invoice INV-0231', 640.0, 'Online', 'paid'], ['#1040 · Table booking', 45.0, 'Makati', 'pending'],
      ['#1043 · Linen shirt', 72.5, 'Main', 'paid'], ['#1039 · Refund, tote bag', -18.0, 'Online', 'refund'], ['#1044 · Pad thai ×3', 210.0, 'Makati', 'paid'],
      ['#1045 · Invoice INV-0232', 1250.0, 'Online', 'pending'], ['#1046 · Table booking', 60.0, 'Main', 'paid'], ['#1047 · Iced tea ×2', 34.9, 'Makati', 'paid'], ['#1048 · Gift wrap, tulips', 96.0, 'Main', 'paid'],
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
  const I = {
    home: '<svg class="i" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
    bag: '<svg class="i" viewBox="0 0 24 24"><path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    box: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3 3 7.5v9L12 21l9-4.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    users: '<svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3 3 0 0 1 0 6M21.5 20a5.5 5.5 0 0 0-4-5.2"/></svg>',
    chart: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    pin: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
    team: '<svg class="i" viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/></svg>',
    search: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
    cal: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    bell: '<svg class="i" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg>',
  };
  const SPARK = { up: '0,16 10,13 20,14 30,9 40,10 50,5 60,3', flat: '0,10 10,12 20,8 30,11 40,9 50,10 60,8', down: '0,6 10,8 20,7 30,11 40,10 50,14 60,15', warn: '0,14 10,14 20,12 30,12 40,9 50,8 60,5' };
  const spark = (k) => `<svg class="ui__spark" viewBox="0 0 60 20" preserveAspectRatio="none"><polyline points="${SPARK[k]}"/></svg>`;
  const HOURS = [[22, 30], [40, 34], [64, 52], [48, 55], [58, 50], [90, 72], [100, 84], [66, 70], [44, 48], [56, 42], [78, 60], [36, 44]];
  const feedRow = ([label, amount, branch, status], isNew) => `<li${isNew ? ' class="new"' : ''}><time>${clock()}</time><em>${label}</em><span>${branch}</span><i class="st st--${status}">${status === 'paid' ? 'Paid' : status === 'pending' ? 'Pending' : 'Refunded'}</i><b>${money(amount)}</b></li>`;
  const staticRows = CONFIG.feed.slice(0, 3).map((r) => feedRow(r, false)).join('');
  const uiMarkup = (live) => `
    <div class="ui">
      <aside class="ui__side">
        <div class="ui__ws"><i>YB</i><div><b>Your Business</b><small>3 branches</small></div></div>
        <small class="ui__sec">Menu</small>
        <span class="on">${I.home}Overview</span><span>${I.bag}Orders<em>12</em></span><span>${I.box}Inventory</span><span>${I.users}Customers</span><span>${I.chart}Reports</span>
        <small class="ui__sec">Manage</small>
        <span>${I.pin}Branches</span><span>${I.team}Team</span>
        <div class="ui__user"><i>MR</i><div><b>Maria Reyes</b><small>Owner</small></div></div>
      </aside>
      <div class="ui__main">
        <div class="ui__top">
          <div class="ui__crumb"><span>Dashboard</span><b>Overview</b></div>
          <div class="ui__search">${I.search}<span>Search orders, products, customers</span><kbd>⌘K</kbd></div>
          <span class="ui__chip">${I.cal}Today, 7 Dec</span>
          <span class="ui__chip ui__chip--live"><i></i>${live ? 'Live' : 'Preview'}</span>
          <span class="ui__bell">${I.bell}<i></i></span>
          <span class="ui__avatar">MR</span>
        </div>
        <div class="ui__kpis">
          <div class="ui__kpi${live ? '' : ' is-sel'}"><small>Revenue</small><b${live ? ' data-dash-total' : ''}>$12,840.50</b><em class="up">▲ 8.2%</em>${spark('up')}<span>vs yesterday</span></div>
          <div class="ui__kpi"><small>Orders</small><b${live ? ' data-dash-count' : ''}>86</b><em class="up">▲ 12</em>${spark('flat')}<span>in the last hour</span></div>
          <div class="ui__kpi"><small>Avg. order</small><b>$149.30</b><em class="down">▼ 1.4%</em>${spark('down')}<span>vs last week</span></div>
          <div class="ui__kpi"><small>Low stock</small><b>4 items</b><em class="warn">Reorder</em>${spark('warn')}<span>Main branch</span></div>
        </div>
        <div class="ui__card ui__chart">
          <div class="ui__head"><div><b>Sales by hour</b><small>All branches · today</small></div><div class="ui__legend"><span><i></i>Today</span><span><i class="prev"></i>Last week</span></div></div>
          <div class="ui__plot">
            <div class="ui__y"><span>$1.5k</span><span>$1k</span><span>$500</span><span>$0</span></div>
            <div class="ui__bars"><div class="ui__grid"><i></i><i></i><i></i><i></i></div>${HOURS.map(([h, p], i) => `<span style="--h:${h};--p:${p};--i:${i}"></span>`).join('')}</div>
          </div>
          <div class="ui__x"><span>8am</span><span>10am</span><span>12pm</span><span>2pm</span><span>4pm</span><span>6pm</span></div>
        </div>
        <div class="ui__card ui__table">
          <div class="ui__head"><div><b>Recent orders</b></div><small class="ui__more">View all →</small></div>
          <div class="ui__th"><span>Time</span><span>Order</span><span>Branch</span><span>Status</span><span>Amount</span></div>
          <ul class="ui__feed"${live ? ' data-dash-feed' : ''}>${live ? '' : staticRows}</ul>
        </div>
      </div>
    </div>`;
  const CODE = [
    '<span class="k">import</span> { useSales, useStock } <span class="k">from</span> <span class="s">"@amica/pos-sdk"</span>;',
    '<span class="k">import</span> { Page, Kpi, SalesChart, ActivityTable } <span class="k">from</span> <span class="s">"./ui"</span>;',
    '',
    '<span class="c">// Live overview for one branch. Numbers update as orders land.</span>',
    '<span class="k">export function</span> <span class="f">Dashboard</span>({ branch }: <span class="t">Props</span>) {',
    '  <span class="k">const</span> sales = <span class="f">useSales</span>(branch, { live: <span class="n">true</span> });',
    '  <span class="k">const</span> lowStock = <span class="f">useStock</span>(branch).<span class="f">filter</span>(isLow);',
    '',
    '  <span class="k">return</span> (',
    '    &lt;<span class="t">Page</span> <span class="a">title</span>=<span class="s">"Overview"</span>&gt;',
    '      &lt;<span class="t">Kpi</span> <span class="a">label</span>=<span class="s">"Revenue"</span> <span class="a">value</span>={sales.total} <span class="a">delta</span>={sales.delta} /&gt;',
    '      &lt;<span class="t">Kpi</span> <span class="a">label</span>=<span class="s">"Orders"</span> <span class="a">value</span>={sales.count} /&gt;',
    '      &lt;<span class="t">SalesChart</span> <span class="a">data</span>={sales.byHour} <span class="a">compare</span>=<span class="s">"lastWeek"</span> /&gt;',
    '      &lt;<span class="t">ActivityTable</span> <span class="a">rows</span>={sales.recent} /&gt;',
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
            <aside class="doc__side">
              <div class="doc__ws"><i>A</i><b>Amica Workspace</b></div>
              <small>Your Business</small>
              <span class="on">${I.box}Project brief</span><span>${I.chart}Requirements</span><span>${I.cal}Timeline</span><span>${I.bag}Budget</span>
              <small>Shared with</small>
              <div class="doc__people"><i>MR</i><i class="p2">JD</i><i class="p3">AC</i><em>+2</em></div>
            </aside>
            <div class="doc__main">
              <div class="doc__bar"><span class="doc__crumb">Projects / Your Business / <b>Project brief</b></span><span class="doc__badge">Draft 2</span><span class="doc__saved">Saved just now</span></div>
              <div class="doc__tools"><b>B</b><i>I</i><u>U</u><em>H1</em><em>H2</em><em>• List</em><em>☑ To-do</em><em>@ Mention</em><em>💬</em></div>
              <small>Updated 2 min ago by Maria R.</small>
              <h4>Inventory and sales system</h4>
              <p>One place to see stock, sales and orders across every branch, for the owners and the cashiers.</p>
              <h5>Goals</h5>
              <ul class="doc__list">
                <li class="ok">Track stock across three branches</li>
                <li class="ok">Live sales dashboard for owners</li>
                <li class="ok">Low-stock alerts by email</li>
                <li>Export reports to accounting</li>
              </ul>
              <div class="doc__note"><i>MR</i><div><b>Maria R.</b><time>10:42</time><span>Can cashiers see only their own branch?</span><em>Reply</em><em>Resolve</em></div></div>
            </div>
          </div>
        </div>
        <div class="app__pane app__pane--design">
          <div class="dz">
            <aside class="dz__side">
              <div class="dz__file"><i></i><b>Dashboard v3</b></div>
              <small>Pages</small><span class="pg on">Overview</span><span class="pg">Orders</span><span class="pg">Components</span>
              <small>Layers</small><span class="l0">▾ Overview / 1440</span><span class="l1">Sidebar</span><span class="l1">Top bar</span><span class="l1 on">▾ KPI cards</span><span class="l2 on">KPI card</span><span class="l2">KPI card</span><span class="l2">KPI card</span><span class="l1">Sales chart</span><span class="l1">Activity table</span>
            </aside>
            <div class="dz__canvas">
              <div class="dz__tools"><span class="on">⌖</span><span>▢</span><span>T</span><span>✎</span><span>💬</span><em>Overview / 1440</em><span class="dz__zoom">62%</span></div>
              <div class="dz__area"><div class="dz__board">${uiMarkup(false)}</div></div>
            </div>
            <aside class="dz__props">
              <small>Design</small>
              <div class="dz__row"><span>W</span><b>184</b><span>H</span><b>72</b></div>
              <div class="dz__row"><span>X</span><b>248</b><span>Y</span><b>96</b></div>
              <small>Fill</small><div class="dz__row"><i class="sw"></i><b>#FFFFFF</b><b>100%</b></div>
              <small>Stroke</small><div class="dz__row"><i class="sw sw--line"></i><b>#E2E8F0</b><b>1</b></div>
              <small>Corner radius</small><div class="dz__row"><b>12</b></div>
              <small>Comments</small><div class="dz__cm"><i>JD</i><span>Add the delta pill here?</span></div>
            </aside>
          </div>
        </div>
        <div class="app__pane app__pane--build">
          <div class="code">
            <aside class="code__side">
              <small>Explorer</small>
              <span class="d">▾ amica-pos</span><span class="d l1">▾ src</span><span class="d l2">▾ components</span><span class="f l3 on">Dashboard.tsx</span><span class="f l3">Kpi.tsx</span><span class="f l3">SalesChart.tsx</span><span class="f l2">orders.ts</span><span class="f l2">stock.ts</span><span class="f l2">stock.test.ts</span><span class="f l1">package.json</span>
            </aside>
            <div class="code__ed">
              <div class="code__tabs"><span class="on">Dashboard.tsx</span><span>orders.ts</span><span>stock.test.ts</span></div>
              <div class="code__body">${CODE.map((l, i) => `<div${i === 12 ? ' class="cur"' : ''}>${l}</div>`).join('')}</div>
              <div class="code__term"><div class="code__ttabs"><span>Problems</span><span>Output</span><span class="on">Terminal</span></div><p><em>❯</em> npm test</p><p><b>✔</b> 142 tests passed <i>(3.2s)</i></p><p><b>✔</b> Types checked · deployed to staging</p></div>
            </div>
            <div class="code__status"><span>⎇ main</span><span>✓ Prettier</span><span>TypeScript 5.6</span><span class="r">Ln 13, Col 8</span><span class="r">UTF-8</span></div>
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
    const row = feedRow;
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

  /* ---------- Hero headline: shrink the type instead of wrapping a line ---------- */
  $$('.hero__title').forEach((h1) => {
    const typed = $('[data-type]', h1);
    const longest = typed ? typed.dataset.type.split('|').reduce((a, b) => (b.length > a.length ? b : a), '') : '';
    const fit = () => {
      const keep = typed ? typed.textContent : '';
      if (typed) typed.textContent = longest;      // size for the longest rotating word so the headline never jitters
      const width = (line) => { const r = document.createRange(); r.selectNodeContents(line); return r.getBoundingClientRect().width; };
      let scale = 1;
      for (let pass = 0; pass < 4; pass++) {         // apply, re-measure, tighten: a font swap can make the first pass optimistic
        h1.style.setProperty('--fit', scale.toFixed(3));
        const room = h1.clientWidth;
        const need = Math.max(0, ...$$('.mask > span', h1).map(width));
        if (need <= room) break;
        scale = Math.max(0.4, scale * (room / need) * 0.985);
      }
      h1.style.setProperty('--fit', scale.toFixed(3));
      if (typed) typed.textContent = keep;
    };
    fit();
    addEventListener('resize', fit);
    addEventListener('load', fit);
    [400, 1500].forEach((ms) => setTimeout(fit, ms));   // webfonts can swap in after the first pass
    if (document.fonts) {
      document.fonts.ready.then(fit);
      document.fonts.addEventListener('loadingdone', fit);
    }
  });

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
  /* ---------- Ecosystem orbit: hover or focus a division to see how it connects; it cycles on its own otherwise ---------- */
  $$('[data-eco]').forEach((orbit) => {
    const host = orbit.closest('.eco__grid') || orbit.parentElement;
    const nodes = $$('.eco__node', orbit);
    const lines = $$('.eco__line', orbit);
    const sparks = $$('.eco__spark', orbit);
    const scene = $('.eco__orbit', orbit) || orbit;
    const caps = $$('.eco__cap', host);
    const dots = $$('.eco__dots button', host);
    let i = 0, hold = false, holdTimer = 0;
    const show = (n) => {
      i = n;
      nodes.forEach((el, k) => el.classList.toggle('is-active', k === n));
      lines.forEach((el, k) => el.classList.toggle('is-hot', k === n));
      sparks.forEach((el, k) => el.classList.toggle('is-hot', k === n));
      caps.forEach((el, k) => el.classList.toggle('is-active', k === n));
      dots.forEach((el, k) => { el.classList.toggle('is-active', k === n); el.setAttribute('aria-selected', String(k === n)); });
    };
    const pin = (n, ms) => { show(n); hold = true; clearTimeout(holdTimer); holdTimer = setTimeout(() => (hold = false), ms); };
    show(0);
    nodes.forEach((el, k) => {
      el.addEventListener('pointerenter', () => pin(k, 5000));
      el.addEventListener('focus', () => pin(k, 5000));
    });
    dots.forEach((el, k) => el.addEventListener('click', () => pin(k, 8000)));
    if (reduce) return;
    orbit.addEventListener('pointermove', (e) => {   // parallax tilt follows the pointer
      const r = orbit.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      scene.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      scene.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
    });
    orbit.addEventListener('pointerleave', () => { scene.style.removeProperty('--rx'); scene.style.removeProperty('--ry'); });
    const seen = whenVisible(orbit, 0.3);
    setInterval(() => { if (seen.visible && !hold && !document.hidden) show((i + 1) % nodes.length); }, 3400);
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
