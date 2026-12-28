/* ================= ДАННЫЕ ================= */
const HOUR = 3600000;
const fm = (n) =>
  Math.round(n)
    .toLocaleString('ru-RU')
    .replace(/[,\u00a0]/g, ' ');
const pad = (n) => String(n).padStart(2, '0');
const hm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());
/* ================= ДАННЫЕ ================= */
const ZC = { std: '#2FD07C', vip: '#FFB04A', boot: '#9B6BFF' };
const ZSPEC = {
  std: { gpu: 'RTX 4060', mon: '240 Гц', chair: 'Кресло 150°', head: '7.1, микрофон' },
  vip: { gpu: 'RTX 4070 Ti', mon: 'QHD 280 Гц', chair: 'Кресло 165°', head: 'Hi-Res звук' },
  boot: { gpu: 'RTX 4080', mon: '360 Гц', chair: 'Кресло 165°', head: 'Для команды' },
};
const CLUBS = [
  {
    id: 'ca',
    name: 'Cyber Arena',
    area: { ru: 'Чиланзар, 9-квартал', uz: 'Chilonzor, 9-mavze' },
    dist: '1,2',
    rating: 4.8,
    rev: 312,
    img: 'hall_ca',
    acc: '#1FE07A',
    zones: { std: { price: 12000, n: 30 }, vip: { price: 18000, n: 10 }, boot: { price: 25000, n: 5 } },
    feat: [
      ['park', 'Парковка', 'Avtoturargoh'],
      ['bar', 'Бар', 'Bar'],
      ['headset', 'Наушники', 'Quloqchin'],
      ['snow', 'Кондиционер', 'Konditsioner'],
      ['wifi', '1 Гбит', '1 Gbit'],
    ],
  },
  {
    id: 'gz',
    name: "Gentlemen's Zone",
    area: { ru: 'Ташкент', uz: 'Toshkent' },
    dist: '2,0',
    rating: 4.9,
    rev: 64,
    img: 'gz',
    logo: true,
    room: { vip: 'gz' },
    acc: '#4D7BFF',
    zones: { vip: { price: 25000, n: 10 }, std: { price: 15000, n: 30 } },
    spec: { vip: { gpu: 'GeForce RTX', mon: '240 Гц', chair: 'Игровое', head: 'Белые RGB' } },
    feat: [
      ['crown', 'VIP-комната 5×5', 'VIP xona 5×5'],
      ['light', 'Неон', 'Neon'],
      ['headset', 'RGB-наушники', 'RGB quloqchin'],
      ['snow', 'Кондиционер', 'Konditsioner'],
    ],
  },
  {
    id: 'nx',
    name: 'Nexus Gaming',
    area: { ru: 'Юнусабад, 4-квартал', uz: 'Yunusobod, 4-mavze' },
    dist: '3,8',
    rating: 4.6,
    rev: 198,
    img: 'hall_nx',
    acc: '#8B4DFF',
    zones: { std: { price: 11000, n: 30 }, vip: { price: 17000, n: 10 }, boot: { price: 24000, n: 5 } },
    feat: [
      ['bar', 'Бар', 'Bar'],
      ['pad', 'PlayStation 5', 'PlayStation 5'],
      ['wifi', '1 Гбит', '1 Gbit'],
    ],
  },
  {
    id: 'px',
    name: 'Pixel Club',
    area: { ru: 'Сергели, ул. Янги Сергели', uz: 'Sergeli, Yangi Sergeli ko‘ch.' },
    dist: '6,1',
    rating: 4.5,
    rev: 87,
    img: 'hall_px',
    acc: '#FF9A3C',
    zones: { std: { price: 10000, n: 30 }, vip: { price: 15000, n: 10 }, boot: { price: 22000, n: 5 } },
    feat: [
      ['park', 'Парковка', 'Avtoturargoh'],
      ['bar', 'Бар', 'Bar'],
    ],
  },
];
const roomOf = (c, z) => (c.room && c.room[z] ? c.room[z] : z === 'std' ? 'hall' : z);
const zImg = (c, z) =>
  IMG[roomOf(c, z) === 'gz' ? 'gz' : z === 'std' ? (c.img.startsWith('hall') ? c.img : 'hall_gz') : z] || IMG[c.img];
const zN = (z) => t(z === 'std' ? 'zStd' : z === 'vip' ? 'zVip' : 'zBoot');
const minP = (c) => Math.min(...Object.values(c.zones).map((z) => z.price));
function rnd(s) {
  let x = s;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}
const SEATS = {};
CLUBS.forEach((c, ci) => {
  const r = rnd(ci * 17 + 5);
  SEATS[c.id] = {};
  Object.entries(c.zones).forEach(([z, v]) => {
    SEATS[c.id][z] = Array.from({ length: v.n }, (_, i) => ({
      id: (z === 'std' ? 'PC-' : z === 'vip' ? 'VIP-' : 'B-') + pad(i + 1),
      busy: r() < (z === 'boot' ? 0.3 : 0.55),
    }));
    if (SEATS[c.id][z].every((s) => s.busy)) SEATS[c.id][z][2].busy = false;
  });
  c.free = Object.values(SEATS[c.id])
    .flat()
    .filter((s) => !s.busy).length;
});
const HIST0 = [
  { t: 'Пополнение · Payme', a: 100000, d: '17.12' },
  { t: 'Бронь · Cyber Arena VIP-03', a: -54000, d: '16.12' },
  { t: 'Бонусы за друга', a: 10000, d: '12.12' },
];
let U = JSON.parse(STORE.getItem('maydon_app_user') || 'null') || {
  name: 'Jasur',
  phone: '+998 90 123-45-67',
  balance: 85000,
  bonus: 3200,
  level: 'Silver',
  xp: 620,
  hours: 146,
  visits: 41,
  notif: true,
  hist: HIST0,
};
let BK = JSON.parse(STORE.getItem('maydon_app_bk') || '[]');
const saveU = () => {
  STORE.setItem('maydon_app_user', JSON.stringify(U));
  STORE.setItem('maydon_app_bk', JSON.stringify(BK));
};
BK.forEach((b) => {
  const s = SEATS[b.club]?.[b.zone]?.find((x) => x.id === b.pc);
  if (s && b.status === 'active') s.mine = true;
});
const ph = (img, cls = '', inner = '', tag = 'div', attr = '') =>
  `<${tag} class="ph ${cls}" ${attr}><img class="bgi" src="${img}" alt="" draggable="false">${inner}</${tag}>`;
const cImg = (c) => IMG[c.img];
