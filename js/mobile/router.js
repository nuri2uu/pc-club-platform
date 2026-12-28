/* ================= ROUTER ================= */
const pagesEl = document.getElementById('pages');
let stack = [];
let TAB = 'home';
let S3 = null;
function el(html) {
  const d = document.createElement('div');
  d.className = 'page';
  d.innerHTML = html;
  return d;
}
function setTab(tab) {
  TAB = tab;
  stack.forEach((p) => p.el.remove());
  if (S3) {
    S3.dispose();
    S3 = null;
  }
  stack = [];
  const p = { name: tab, el: el('') };
  p.el.classList.add('fade-enter');
  pagesEl.appendChild(p.el);
  stack.push(p);
  renderPage(p);
  requestAnimationFrame(() => requestAnimationFrame(() => p.el.classList.remove('fade-enter')));
  renderTabs();
}
function push(name, args = {}) {
  const prev = stack[stack.length - 1];
  const p = { name, args, el: el('') };
  p.el.classList.add('enter');
  pagesEl.appendChild(p.el);
  stack.push(p);
  renderPage(p);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      p.el.classList.remove('enter');
      prev.el.classList.add('below');
    }),
  );
  renderTabs();
}
function pop() {
  if (stack.length < 2) return;
  const p = stack.pop();
  const prev = stack[stack.length - 1];
  if (p.name === 'pc' && S3) {
    S3.dispose();
    S3 = null;
  }
  p.el.classList.add('leave');
  prev.el.classList.remove('below');
  setTimeout(() => p.el.remove(), 400);
  renderPage(prev, true);
  renderTabs();
}
function topPage() {
  return stack[stack.length - 1];
}
function rerender() {
  stack.forEach((p) => {
    if (p.name !== 'pc') renderPage(p, true);
    else renderPcStatic(p);
  });
  renderTabs();
}
function renderTabs() {
  const tp = topPage();
  const sbx = document.getElementById('selbar');
  if (sbx) sbx.classList.toggle('show', !!(tp && tp.name === 'club' && tp.args && tp.args.sel));
  const hide = ['pc', 'ticket', 'club', 'order'].includes(tp?.name) || tp?.args?.pushed;
  const tb = document.getElementById('tabbar');
  tb.classList.toggle('hide', !!hide);
  const n = BK.filter((b) => b.status === 'active').length,
    cn = cartN();
  tb.innerHTML = ['home', 'clubs', 'bar', 'bookings', 'profile']
    .map(
      (k) =>
        `<button class="tab ${TAB === k ? 'active' : ''}" data-tab="${k}">${IC(k)}${t(k)}${k === 'bookings' && n ? `<span class="cnt">${n}</span>` : ''}${k === 'bar' && cn ? `<span class="cnt">${cn}</span>` : ''}</button>`,
    )
    .join('');
  tb.querySelectorAll('[data-tab]').forEach(
    (b) =>
      (b.onclick = () => {
        if (TAB === b.dataset.tab && stack.length === 1) return;
        setTab(b.dataset.tab);
      }),
  );
  renderCartBar();
}
function renderPage(p, keepScroll) {
  const sc = p.el.scrollTop,
    hs = [...p.el.querySelectorAll('.hscroll,.chips,.slots,.feat')].map((x) => x.scrollLeft);
  ({
    home: pHome,
    clubs: pClubs,
    bar: pBar,
    bookings: pBookings,
    profile: pProfile,
    club: pClub,
    pc: pPc,
    ticket: pTicket,
    order: pOrder,
  })[p.name](p);
  if (keepScroll) {
    p.el.scrollTop = sc;
    [...p.el.querySelectorAll('.hscroll,.chips,.slots,.feat')].forEach((x, i) => {
      x.scrollLeft = hs[i] || 0;
    });
  }
}
