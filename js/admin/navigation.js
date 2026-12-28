/* ============ НАВИГАЦИЯ ============ */
const VIEWS = ['hall', 'pcs', 'cash', 'bar', 'clients', 'book', 'tariff', 'report', 'settings'];
function renderNav() {
  const nb = S.bookings.filter((b) => b.status === 'new').length,
    natt = S.pcs.filter((p) => alertsOf(p).length).length;
  $('#nav').innerHTML = VIEWS.map(
    (v) =>
      `<button class="nav ${S.view === v ? 'active' : ''}" data-view="${v}">${IC(NIC[v], 21)}<span>${t(v)}</span>${v === 'book' && nb ? `<span class="cnt">${nb}</span>` : ''}${v === 'pcs' && natt ? `<span class="cnt" title="Требуют внимания">${natt}</span>` : ''}</button>`,
  ).join('');
  const sh = S.shift;
  $('#shiftMini').innerHTML = sh.open
    ? `<div class="l"><span class="dot" style="background:var(--accent)"></span>${t('shiftOpen')}</div><div class="v">${sh.cashier}, с ${hm(sh.openedAt)}</div><div class="l" style="margin-top:9px">Наличные в кассе</div><div class="v big">${fmt(cashInDrawer())}</div>`
    : `<div class="l"><span class="dot" style="background:var(--danger)"></span>${t('shiftClosed')}</div><button class="btn primary sm" style="margin-top:8px;width:100%" id="miniOpen">Открыть смену</button>`;
  const mo = $('#miniOpen');
  if (mo) mo.onclick = openShiftModal;
}
$('#nav').addEventListener('click', (e) => {
  const b = e.target.closest('[data-view]');
  if (!b) return;
  go(b.dataset.view);
});
function go(v) {
  if (MAPEDIT && v !== 'hall') {
    S.layout = JSON.parse(MAPSNAP);
    MAPEDIT = false;
  }
  S.view = v;
  save();
  closeDrawer();
  render();
}
function renderTop() {
  $('#title').textContent = t(S.view);
  const subs = {
    hall: () => {
      const c = countBy();
      return `${S.pcs.length} ПК, свободно ${c.free}, занято ${c.busy}`;
    },
    pcs: () => {
      const on = S.pcs.filter((p) => p.tech.power === 'on').length,
        a = S.pcs.filter((p) => alertsOf(p).length).length;
      return `Включено ${on} из ${S.pcs.length}${a ? `, требуют внимания ${a}` : ''}`;
    },
    cash: () => (S.shift.open ? `Смена ${S.shift.cashier}, открыта в ${hm(S.shift.openedAt)}` : 'Смена закрыта'),
    bar: () => `${S.products.length} товаров`,
    clients: () => `${S.clients.length} клиентов в базе`,
    book: () => `${S.bookings.filter((b) => b.status !== 'done' && b.status !== 'cancel').length} активных`,
    tariff: () => 'Цены за час по зонам и времени',
    report: () => 'Выручка, загрузка и бар',
    settings: () => 'Клуб, оплата и касса',
  };
  $('#subtitle').textContent = subs[S.view]();
  const nb = $('#netBtn');
  nb.className = 'pill ' + (S.online ? 'on' : 'offnet');
  nb.innerHTML = IC('wifi', 20) + (S.online ? t('online') : t('offline'));
  $('#offBanner').classList.toggle('show', !S.online);
  $('#queueN').textContent = S.queue;
  $('#gsearch').placeholder = t('search');
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === LANG));
}
function render() {
  ensureTech();
  if (S.view !== 'hall') drop3D();
  renderNav();
  renderTop();
  ({
    hall: vHall,
    pcs: vPcs,
    cash: vCash,
    bar: vBar,
    clients: vClients,
    book: vBook,
    tariff: vTariff,
    report: vReport,
    settings: vSettings,
  })[S.view]();
}
