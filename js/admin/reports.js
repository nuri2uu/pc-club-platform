/* ============ ОТЧЁТЫ ============ */
let RP = 'week';
function vReport() {
  const r = rnd(RP === 'week' ? 11 : RP === 'month' ? 23 : 5);
  const n = RP === 'day' ? 12 : RP === 'week' ? 7 : 30;
  const labels =
    RP === 'day'
      ? Array.from({ length: 12 }, (_, i) => pad(i * 2) + ':00')
      : RP === 'week'
        ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
        : Array.from({ length: 30 }, (_, i) => String(i + 1));
  const games = [],
    barv = [];
  for (let i = 0; i < n; i++) {
    const base = RP === 'day' ? (i >= 6 ? 900000 : 300000) : RP === 'week' && i >= 4 ? 5200000 : 3600000;
    games.push(base * (0.75 + r() * 0.5));
    barv.push(base * 0.22 * (0.7 + r() * 0.6));
  }
  const tot = games.reduce((a, b) => a + b, 0),
    totB = barv.reduce((a, b) => a + b, 0);
  const max = Math.max(...games.map((g, i) => g + barv[i]));
  const W = 620,
    H = 310,
    bw = Math.min(40, (W / n) * 0.6),
    st = niceStep(max / 4),
    yM = st * Math.ceil(max / st),
    Y = (v) => H - (v / yM) * (H - 14),
    rt = (x, y, w, h, rr) =>
      `M${x} ${y + h}V${y + rr}q0 ${-rr} ${rr} ${-rr}h${w - 2 * rr}q${rr} 0 ${rr} ${rr}V${y + h}z`;
  const grid = Array.from(
    { length: Math.round(yM / st) + 1 },
    (_, k) =>
      `<line class="gl" x1="0" x2="${W}" y1="${Y(k * st)}" y2="${Y(k * st)}"/><text x="-10" y="${Y(k * st) + 4}" text-anchor="end">${k ? mln(k * st) : '0'}</text>`,
  ).join('');
  const bars = games
    .map((g, i) => {
      const cw = W / n,
        x = i * cw + (cw - bw) / 2,
        y1 = Y(g),
        y2 = Y(g + barv[i]);
      return `<g class="c" data-tip="${labels[i]}|Игры;${fmt(g)}|Бар;${fmt(barv[i])}|Всего;${fmt(g + barv[i])}"><rect class="hb" x="${i * cw}" y="0" width="${cw}" height="${H}" rx="8"/><rect x="${x}" y="${y1}" width="${bw}" height="${H - y1}" fill="var(--c1)"/><path d="${rt(x, y2, bw, Math.max(5, y1 - y2 - 2), 4)}" fill="var(--c2)"/></g>`;
    })
    .join('');
  const heat = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
    .map(
      (d, di) =>
        `<span>${d}</span>` +
        Array.from({ length: 24 }, (_, h) => {
          let v = (h >= 14 && h <= 23 ? 0.65 : h < 3 ? 0.45 : h < 9 ? 0.08 : 0.3) + (di >= 4 ? 0.2 : 0) + r() * 0.15;
          v = Math.min(1, v);
          return `<i data-tip="${d}, ${pad(h)}:00|Загрузка;${Math.round(v * 100)}%" style="background:color-mix(in srgb,#2FD07C ${Math.round(6 + v * 88)}%,#15201c)"></i>`;
        }).join(''),
    )
    .join('');
  const pm = [
    ['Наличные', 38, '#ECF3EF'],
    ['Карта', 22, '#4C8DFF'],
    ['Payme', 17],
    ['Click', 14],
    ['Uzum', 9, '#8B5CF6'],
  ];
  const topP = S.products
    .slice()
    .sort((a, b) => (b.price - b.cost) * (40 - b.stock) - (a.price - a.cost) * (40 - a.stock))
    .slice(0, 5);
  $('#view').innerHTML = `<div class="toolbar">${[
    ['day', 'Сегодня'],
    ['week', 'Неделя'],
    ['month', 'Месяц'],
  ]
    .map(([k, l]) => `<button class="chip ${RP === k ? 'active' : ''}" data-rp="${k}">${l}</button>`)
    .join('')}<button class="btn sm" id="expCsv" style="margin-left:auto">Скачать CSV</button></div>
  <div class="stats"><div class="stat"><div class="l">Выручка</div><div class="v">${fmt(tot + totB)}</div><div class="d" style="color:var(--accent)">+12% к прошлому периоду</div></div><div class="stat"><div class="l">Игровое время</div><div class="v">${fmt(tot)}</div><div class="d">${Math.round(tot / 12000)} проданных часов</div></div><div class="stat"><div class="l">Бар</div><div class="v">${fmt(totB)}</div><div class="d">прибыль ≈ ${fmt(totB * 0.38)}</div></div><div class="stat"><div class="l">Средняя загрузка</div><div class="v">${RP === 'day' ? 64 : RP === 'week' ? 58 : 55}%</div><div class="d">пик: пятница и суббота, 19–23</div></div></div>
  <div class="cols"><div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:14px;flex-wrap:wrap"><h3>Выручка, млн сум</h3><div class="lg"><span><span class="sw" style="background:var(--c1)"></span>Игровое время</span><span><span class="sw" style="background:var(--c2)"></span>Бар</span></div></div><svg class="chart" viewBox="-34 -6 ${W + 38} ${H + 34}" role="img" aria-label="Выручка по периодам">${grid}${bars}${labels.map((l, i) => (n <= 12 || i % 3 === 0 ? `<text x="${(i * W) / n + W / n / 2}" y="${H + 20}" text-anchor="middle">${l}</text>` : '')).join('')}</svg></div>
  <div class="card"><h3>Способы оплаты</h3>${pm.map((p) => `<div class="hb-row"><span>${p[0]}</span><u style="width:${(p[1] / pm[0][1]) * 100}%"></u><b>${p[1]}%</b></div>`).join('')}
  <h3 style="margin-top:22px">Самое прибыльное в баре</h3>${topP.map((p) => `<div class="pline">${pImg(p, 24)}<span>${p.name}</span><span class="hint">+${fmtN(p.price - p.cost)} за шт</span></div>`).join('')}</div></div>
  <div class="card" style="margin-top:14px"><h3>Загрузка зала по часам</h3><div class="heat"><span></span>${Array.from({ length: 24 }, (_, h) => `<span style="text-align:center">${h % 3 === 0 ? h : ''}</span>`).join('')}${heat}</div><div class="hint" style="margin-top:10px">Чем ярче клетка, тем больше занято мест. Утро будней почти пустое, его можно заполнить пакетом «Утро».</div></div>`;
  $('#view')
    .querySelectorAll('[data-rp]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          RP = b.dataset.rp;
          vReport();
        }),
    );
  $('#expCsv').onclick = () => {
    const csv =
      'Период;Игры;Бар\n' + labels.map((l, i) => `${l};${Math.round(games[i])};${Math.round(barv[i])}`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
    a.download = 'otchet-kluba.csv';
    a.click();
    toast('Отчёт скачан', 'otchet-kluba.csv');
  };
}
