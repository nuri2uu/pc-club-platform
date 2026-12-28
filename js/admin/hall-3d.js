/* ============ ЖИВОЙ 3D-ЗАЛ ============ */
let S3 = null,
  Z3 = 'std',
  SIG3 = '';
const Z3L = { std: 'Общий зал', vip: 'VIP', boot: 'Bootcamp' };
const leftS = (ms) => {
  const m = Math.max(0, Math.ceil(ms / MIN));
  return m >= 60 ? `${Math.floor(m / 60)}:${pad(m % 60)}` : m + ' м';
};
function seat3(p) {
  const now = Date.now(),
    low = p.status === 'busy' && p.end - now < 5 * MIN,
    b =
      p.status === 'booked' &&
      S.bookings.find((b) => b.pc === p.id && (b.status === 'confirmed' || b.status === 'new'));
  const q = ($('#gsearch').value || '').toLowerCase(),
    hit = !q || p.id.toLowerCase().includes(q) || (p.client && client(p.client)?.name.toLowerCase().includes(q)),
    dim = (S.filter !== 'all' && p.status !== S.filter) || !hit;
  const n = p.id.replace(/^\D+/, '');
  return {
    id: p.id,
    busy: p.status === 'busy',
    color: dim
      ? '#39433f'
      : p.status === 'free'
        ? '#2FD07C'
        : p.status === 'busy'
          ? low
            ? '#FF6B61'
            : '#8DB8FF'
          : p.status === 'booked'
            ? '#FFB04A'
            : '#6d7975',
    label: dim ? n : p.status === 'busy' ? `${n}<i>${leftS(p.end - now)}</i>` : b ? `${n}<i>${hm(b.from)}</i>` : n,
  };
}
const list3 = () => S.pcs.filter((p) => p.zone === Z3);
function hall3dHtml() {
  return `<div class="v3wrap" id="v3w"><div class="v3z">${Object.keys(S.zones)
    .map((z) => {
      const L = S.pcs.filter((p) => p.zone === z);
      return `<button data-z3="${z}" class="${Z3 === z ? 'on' : ''}"><img src="${zoneImg(z)}" alt=""><b>${Z3L[z]}</b><span>${L.filter((p) => p.status === 'free').length} из ${L.length} свободно</span></button>`;
    })
    .join('')}</div></div>`;
}
function drop3D() {
  if (S3) {
    try {
      S3.dispose();
    } catch (e) {}
    S3 = null;
  }
  const h = $('#hall3d');
  if (h) h.remove();
  SIG3 = '';
}
function mount3D(keep) {
  const w = $('#v3w');
  if (!w) return;
  w.querySelectorAll('[data-z3]').forEach(
    (b) =>
      (b.onclick = () => {
        if (Z3 === b.dataset.z3) return;
        Z3 = b.dataset.z3;
        closeDrawer();
        drop3D();
        vHall();
      }),
  );
  if (keep) {
    w.prepend(keep);
    sync3D(true);
    return;
  }
  if (!window.Maydon3D || !Maydon3D.supported()) {
    w.insertAdjacentHTML(
      'beforeend',
      '<div class="v3no">На этом компьютере 3D не поддерживается. Откройте «Карта» или «Список».</div>',
    );
    return;
  }
  const h = document.createElement('div');
  h.id = 'hall3d';
  w.prepend(h);
  try {
    S3 = Maydon3D.mount(h, {
      club: 'Cyber Arena',
      zone: Z3,
      mode: 'hall',
      noSeat: true,
      chrome: false,
      hotspots: false,
      hallHint: false,
      bigChips: true,
      hallPad: { t: 0.04, b: 0.04, x: 0.035, l: 0.15 },
      ...(Z3 === 'std' ? { hallAz: 0, hallEl: 0.86 } : {}),
      lang: LANG,
      top: 14,
      seats: list3().map(seat3),
      onPick: (s) => {
        if (s.id) openPC(s.id);
      },
    });
    SIG3 = sig3();
  } catch (e) {
    console.error(e);
    h.remove();
    S3 = null;
  }
}
const sig3 = () =>
  list3()
    .map((p) => {
      const s = seat3(p);
      return s.color + s.label;
    })
    .join('|');
function sync3D(force) {
  if (!S3 || !S3.setSeats) return;
  const g = sig3();
  if (!force && g === SIG3) return;
  SIG3 = g;
  S3.setSeats(list3().map(seat3));
}
function tick3D() {
  if (S3 && (S.hallMode || '3d') === '3d') sync3D();
}
function focus3D(id) {
  if (!S3 || S.view !== 'hall' || (S.hallMode || '3d') !== '3d') return;
  const p = pcById(id);
  if (!p) return;
  if (p.zone !== Z3) {
    Z3 = p.zone;
    drop3D();
    vHall();
  }
  if (S3)
    S3.flyTo(
      list3().findIndex((x) => x.id === id),
      $('#drawer').offsetWidth,
    );
}
