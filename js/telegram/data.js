/* ================= ДАННЫЕ ================= */
const HOUR = 3600000,
  MIN = 60000;
const pad = (n) => String(n).padStart(2, '0');
const fm = (n) =>
  Math.round(n)
    .toLocaleString('ru-RU')
    .replace(/[,\u00a0]/g, ' ');
const hm = (t) => {
  const d = new Date(t);
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
function rnd(s) {
  let x = s;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}
const ZC = { std: '#2FD07C', vip: '#FFB04A', boot: '#9B6BFF' };
const ZN = (z) => ({ std: T('Стандарт', 'Standart'), vip: 'VIP', boot: 'Bootcamp' })[z];
const ZSPEC = {
  std: ['RTX 4060', T('240 Гц', '240 Hz'), T('Кресло 150°', 'Kreslo 150°')],
  vip: ['RTX 4070 Ti', T('QHD 280 Гц', 'QHD 280 Hz'), T('Кресло 165°', 'Kreslo 165°')],
  boot: ['RTX 4080', T('360 Гц', '360 Hz'), T('Для команды', 'Jamoa uchun')],
};
const CLUBS = [
  {
    id: 'gz',
    name: "Gentlemen's Zone",
    area: { ru: 'Ташкент', uz: 'Toshkent' },
    dist: '2,0',
    rating: 4.9,
    img: 'gz',
    logo: true,
    acc: '#4D7BFF',
    zones: { std: { price: 15000, n: 30 }, vip: { price: 25000, n: 10, room: 'gz' } },
    spec: { vip: ['GeForce RTX', T('240 Гц', '240 Hz'), T('Игровое кресло', 'O‘yin kreslosi')] },
  },
  {
    id: 'ca',
    name: 'Cyber Arena',
    area: { ru: 'Чиланзар, 9-кв.', uz: 'Chilonzor, 9-mavze' },
    dist: '1,2',
    rating: 4.8,
    img: 'hall_ca',
    acc: '#1FE07A',
    zones: { std: { price: 12000, n: 30 }, vip: { price: 18000, n: 10 }, boot: { price: 25000, n: 5 } },
  },
  {
    id: 'nx',
    name: 'Nexus Gaming',
    area: { ru: 'Юнусабад, 4-кв.', uz: 'Yunusobod, 4-mavze' },
    dist: '3,8',
    rating: 4.6,
    img: 'hall_nx',
    acc: '#8B4DFF',
    zones: { std: { price: 11000, n: 30 }, vip: { price: 17000, n: 10 }, boot: { price: 24000, n: 5 } },
  },
  {
    id: 'px',
    name: 'Pixel Club',
    area: { ru: 'Сергели', uz: 'Sergeli' },
    dist: '6,1',
    rating: 4.5,
    img: 'hall_px',
    acc: '#FF9A3C',
    zones: { std: { price: 10000, n: 30 }, vip: { price: 15000, n: 10 }, boot: { price: 22000, n: 5 } },
  },
];
const clubBy = (id) => CLUBS.find((c) => c.id === id);
const roomOf = (c, z) => c.zones[z].room || (z === 'std' ? 'hall' : z);
const zImg = (c, z) =>
  IMG[roomOf(c, z) === 'gz' ? 'gz' : z === 'std' ? (c.img.startsWith('hall') ? c.img : 'hall_gz') : z];
const rate = (c) => String(c.rating).replace('.', ',');
const SEATS = {};
CLUBS.forEach((c, ci) => {
  const r = rnd(ci * 13 + 7);
  SEATS[c.id] = {};
  Object.entries(c.zones).forEach(([z, v]) => {
    const L = (SEATS[c.id][z] = Array.from({ length: v.n }, (_, i) => ({
      id: (z === 'std' ? 'PC-' : z === 'vip' ? 'VIP-' : 'B-') + pad(i + 1),
      busy: r() < (z === 'boot' ? 0.35 : 0.55),
    })));
    if (L.every((s) => s.busy)) L[2].busy = false;
  });
});
const mineSeat = (club, pc) => ST.bk.some((b) => b.status === 'active' && b.club === club && b.pc === pc);
const freeIn = (c, z) => SEATS[c.id][z].filter((s) => !s.busy && !mineSeat(c.id, s.id)).length;
const freeN = (c) => Object.keys(c.zones).reduce((a, z) => a + freeIn(c, z), 0);
const ph = (img, cls, inner, tag = 'div', attr = '') =>
  `<${tag} class="ph ${cls}" ${attr}><img class="bg" src="${img}" alt="" draggable="false">${inner}</${tag}>`;
const PAYC = { Click: ['#0A8FEA', 'Click'], Payme: ['#33CCCC', 'Payme'], Uzum: ['#7B2BF9', 'Uzum'] };
function qrSvg(seed) {
  const N = 25,
    r = rnd(seed * 7 + 3);
  let s = '';
  const fin = (x, y) => {
    s += `<rect x="${x}" y="${y}" width="7" height="7" rx="1.6" fill="#000"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".6" fill="#000"/>`;
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inF && r() < 0.48) s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="#000"/>`;
    }
  fin(0, 0);
  fin(N - 7, 0);
  fin(0, N - 7);
  return `<svg viewBox="0 0 ${N} ${N}">${s}</svg>`;
}
