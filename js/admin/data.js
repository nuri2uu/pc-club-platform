/* ============ ДАННЫЕ ============ */
const MIN = 60000,
  HOUR = 3600000;
const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' сум';
const fmtN = (n) => Math.round(n).toLocaleString('ru-RU');
const pad = (n) => String(n).padStart(2, '0');
const hm = (ts) => {
  const d = new Date(ts);
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
const dur = (ms) => {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    ss = s % 60;
  return h ? `${h}:${pad(m)}:${pad(ss)}` : `${pad(m)}:${pad(ss)}`;
};
const uid = () => Math.random().toString(36).slice(2, 9);
function rnd(seed) {
  let x = seed;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}

function seed() {
  const now = Date.now(),
    r = rnd(7);
  const zones = {
    std: { name: 'Стандарт', desc: 'RTX 4060, 240 Гц', price: 12000 },
    vip: { name: 'VIP', desc: 'RTX 4070 Ti, QHD 280 Гц', price: 18000 },
    boot: { name: 'Bootcamp 5×5', desc: 'RTX 4080, 360 Гц, отдельная комната', price: 25000 },
  };
  const names = [
    'Азиз К.',
    'Бехзод Т.',
    'Жасур Р.',
    'Сардор А.',
    'Отабек Н.',
    'Дилшод М.',
    'Шахзод У.',
    'Улугбек С.',
    'Тимур Х.',
    'Фаррух Ю.',
    'Ислом Б.',
    'Нодир К.',
    'Рустам Э.',
    'Акмаль Ш.',
    'Санжар Ф.',
    'Достон И.',
    'Абдулла О.',
    'Мухаммад З.',
    'Камрон Г.',
    'Элдор В.',
  ];
  const clients = names.map((n, i) => ({
    id: 'c' + i,
    name: n,
    phone:
      '+998 9' +
      (i % 4) +
      ' ' +
      (100 + Math.floor(r() * 899)) +
      '-' +
      pad(Math.floor(r() * 99)) +
      '-' +
      pad(Math.floor(r() * 99)),
    balance: Math.round(r() * 12) * 5000,
    bonus: Math.round(r() * 400) * 10,
    visits: 3 + Math.floor(r() * 80),
    level: ['Bronze', 'Silver', 'Gold'][Math.floor(r() * 3)],
  }));
  const pcs = [];
  const mk = (zone, prefix, n) => {
    for (let i = 1; i <= n; i++) pcs.push({ id: prefix + pad(i), zone, status: 'free', locked: false });
  };
  mk('std', 'PC-', 30);
  mk('vip', 'VIP-', 10);
  mk('boot', 'B-', 5);
  pcs.forEach((p, i) => {
    const x = r();
    if (p.zone === 'boot') {
      if (i < pcs.length - 2) {
        p.status = 'busy';
      }
    } else if (x < 0.55) p.status = 'busy';
    else if (x < 0.64) p.status = 'booked';
    else if (x < 0.68) p.status = 'off';
    if (p.status === 'busy') {
      const total = (1 + Math.floor(r() * 3)) * HOUR;
      const left = 12 * MIN + Math.floor(r() * (total - 12 * MIN));
      p.client = clients[Math.floor(r() * clients.length)].id;
      p.start = now - (total - left);
      p.end = now + left;
      p.paid = (zones[p.zone].price * total) / HOUR;
    }
  });
  // a couple ending soon
  const busy = pcs.filter((p) => p.status === 'busy');
  if (busy[2]) {
    busy[2].end = now + 3 * MIN + 20000;
  }
  if (busy[5]) {
    busy[5].end = now + 70000;
  }
  const bookings = [];
  pcs
    .filter((p) => p.status === 'booked')
    .forEach((p, i) => {
      const c = clients[(i * 3 + 2) % clients.length];
      bookings.push({
        id: uid(),
        client: c.id,
        pc: p.id,
        from: now + (15 + i * 20) * MIN,
        hours: 1 + (i % 3),
        status: 'confirmed',
        source: i % 2 ? 'Приложение' : 'Телефон',
        prepaid: i % 2 ? zones[p.zone].price * (1 + (i % 3)) : 0,
      });
    });
  const products = [
    { id: 'p1', name: 'Coca-Cola 0,5', price: 8000, cost: 5200, stock: 34, cat: 'Напитки' },
    { id: 'p2', name: 'Flash Up', price: 9000, cost: 6000, stock: 5, cat: 'Напитки' },
    { id: 'p3', name: 'Сок Bliss', price: 7000, cost: 4500, stock: 18, cat: 'Напитки' },
    { id: 'p4', name: 'Вода Hydrolife', price: 4000, cost: 2200, stock: 40, cat: 'Напитки' },
    { id: 'p5', name: 'Кофе 3в1', price: 5000, cost: 1500, stock: 60, cat: 'Напитки' },
    { id: 'p6', name: 'Snickers', price: 9000, cost: 6500, stock: 22, cat: 'Снеки' },
    { id: 'p7', name: 'Lays 90 г', price: 12000, cost: 8500, stock: 3, cat: 'Снеки' },
    { id: 'p8', name: 'Хот-дог', price: 15000, cost: 7000, stock: 14, cat: 'Еда' },
    { id: 'p9', name: 'Доширак', price: 10000, cost: 5500, stock: 25, cat: 'Еда' },
    { id: 'p10', name: 'Аренда наушников', price: 5000, cost: 0, stock: 99, cat: 'Услуги' },
  ];
  const ops = [];
  const add = (minsAgo, type, amount, method, note) =>
    ops.push({ id: uid(), t: now - minsAgo * MIN, type, amount, method, note });
  add(210, 'Открытие смены', 500000, 'Наличные', 'Остаток в кассе');
  add(190, 'Пополнение', 50000, 'Наличные', 'Жасур Р.');
  add(170, 'Сеанс', 36000, 'Баланс', 'PC-04 · 3 ч');
  add(150, 'Бар', 17000, 'Карта', 'Coca-Cola, Snickers');
  add(130, 'Пополнение', 100000, 'Payme', 'Бехзод Т. · через QR');
  add(95, 'Сеанс', 54000, 'Наличные', 'VIP-03 · 3 ч');
  add(80, 'Пополнение', 30000, 'Click', 'Сардор А.');
  add(60, 'Бар', 24000, 'Наличные', 'Хот-дог, Кофе 3в1 ×2');
  add(42, 'Сеанс', 125000, 'Карта', 'Bootcamp, вся команда');
  add(25, 'Пополнение', 70000, 'Uzum', 'Отабек Н.');
  add(12, 'Расход', -35000, 'Наличные', 'Вода в кулер');
  const tariffs = {
    periods: ['Утро 08–12', 'День 12–18', 'Вечер 18–24', 'Ночь 00–08'],
    days: ['Пн–Чт', 'Пт', 'Сб–Вс'],
    mult: [
      [0.8, 1, 1.2, 0.7],
      [0.8, 1.1, 1.3, 0.8],
      [1, 1.2, 1.3, 0.9],
    ],
  };
  const packages = [
    { id: uid(), name: '3 часа', zone: 'std', hours: 3, price: 30000 },
    { id: uid(), name: 'Ночь 00–08', zone: 'std', hours: 8, price: 45000 },
    { id: uid(), name: 'VIP 5 часов', zone: 'vip', hours: 5, price: 75000 },
    { id: uid(), name: 'Bootcamp на команду, 3 ч', zone: 'boot', hours: 3, price: 330000 },
  ];
  return {
    v: 5,
    zones,
    clients,
    pcs,
    bookings,
    products,
    ops,
    tariffs,
    packages,
    shift: { open: true, cashier: 'Азиз', openedAt: now - 210 * MIN, openCash: 500000 },
    online: true,
    queue: 0,
    settings: {
      click: true,
      payme: true,
      uzum: true,
      fiscal: true,
      ccboot: true,
      autoLock: true,
      warn5: true,
      tg: true,
    },
    view: 'hall',
    filter: 'all',
  };
}
let S;
try {
  S = JSON.parse(STORE.getItem('maydon_admin'));
  if (!S || S.v !== 5) S = seed();
} catch (e) {
  S = seed();
}
const save = () => STORE.setItem('maydon_admin', JSON.stringify(S));
const client = (id) => S.clients.find((c) => c.id === id);
const pcById = (id) => S.pcs.find((p) => p.id === id);
