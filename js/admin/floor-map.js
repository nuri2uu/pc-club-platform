/* ============ КАРТА ЗАЛА ============ */
const MAP_CW = 64,
  MAP_CH = 46;
const OBJ = {
  door: { n: 'Дверь', ic: 'door' },
  exit: { n: 'Вход', ic: 'arrow' },
  wc: { n: 'Туалет', ic: 'people' },
  cash: { n: 'Касса', ic: 'card' },
  bar: { n: 'Бар', ic: 'bar' },
  sofa: { n: 'Отдых', ic: 'sofa' },
  tv: { n: 'ТВ', ic: 'monitor' },
  label: { n: 'Подпись', ic: 'note' },
};
const ZCOL = { std: '#5FD39A', vip: '#C59BFF', boot: '#FF7BB5' };
let MAPEDIT = false,
  MAPTOOL = 'move',
  MAPSNAP = null;
function defaultLayout() {
  const pos = {},
    put = (id, x, y) => (pos[id] = [x, y]);
  for (let i = 1; i <= 5; i++) put('PC-' + pad(i), 0, 7 + i);
  for (let i = 0; i < 5; i++) {
    put('PC-' + pad(6 + i), 3, 8 + i);
    put('PC-' + pad(11 + i), 4, 8 + i);
    put('PC-' + pad(16 + i), 7, 8 + i);
    put('PC-' + pad(21 + i), 8, 8 + i);
  }
  for (let i = 0; i < 5; i++) {
    put('VIP-' + pad(1 + i), 2 + i, 1);
    put('VIP-' + pad(6 + i), 2 + i, 2);
  }
  for (let i = 0; i < 5; i++) put('PC-' + pad(26 + i), 11, 8 + i);
  for (let i = 0; i < 5; i++) put('B-' + pad(1 + i), 13 + i, 2);
  return {
    cols: 20,
    rows: 14,
    pos,
    walls: [
      [9, 0, 9, 5],
      [0, 5, 3, 5],
      [4, 5, 9, 5],
      [11, 0, 11, 5],
      [11, 5, 13, 5],
      [14, 5, 20, 5],
    ],
    objs: [
      { t: 'label', x: 0, y: 0, w: 2, text: 'VIP' },
      { t: 'label', x: 17, y: 0, w: 3, text: 'Bootcamp' },
      { t: 'label', x: 0, y: 6, w: 3, text: 'Общий зал' },
      { t: 'door', x: 3, y: 5 },
      { t: 'door', x: 13, y: 5 },
      { t: 'wc', x: 9, y: 0 },
      { t: 'wc', x: 10, y: 0 },
      { t: 'tv', x: 13, y: 0, w: 3 },
      { t: 'sofa', x: 2, y: 4, w: 3 },
      { t: 'bar', x: 13, y: 8, w: 3 },
      { t: 'sofa', x: 13, y: 11, w: 2 },
      { t: 'cash', x: 16, y: 11, w: 2 },
      { t: 'exit', x: 19, y: 12 },
    ],
  };
}
function ensureLayout() {
  if (!S.layout) S.layout = defaultLayout();
  const L = S.layout;
  S.pcs.forEach((p) => {
    if (L.pos[p.id]) return;
    for (let y = 0; y < L.rows; y++)
      for (let x = 0; x < L.cols; x++) {
        if (!L.pos[p.id] && !mapOcc(x, y)) L.pos[p.id] = [x, y];
      }
  });
}
function mapOcc(x, y, except) {
  const L = S.layout;
  return Object.entries(L.pos).find(([id, v]) => id !== except && v[0] === x && v[1] === y);
}
function mapTile(p) {
  const [x, y] = S.layout.pos[p.id],
    now = Date.now(),
    q = ($('#gsearch').value || '').toLowerCase(),
    f = S.filter;
  const hit = !q || p.id.toLowerCase().includes(q) || (p.client && client(p.client)?.name.toLowerCase().includes(q));
  const dim = (f !== 'all' && p.status !== f) || !hit;
  let sub = '';
  if (p.status === 'busy') sub = `<span class="tmr" data-mtm="${p.id}">${dur(p.end - now)}</span>`;
  else if (p.status === 'booked') {
    const b = S.bookings.find((b) => b.pc === p.id && (b.status === 'confirmed' || b.status === 'new'));
    sub = b ? 'в ' + hm(b.from) : 'бронь';
  } else if (p.status === 'free') sub = 'своб.';
  else sub = 'ремонт';
  const low = p.status === 'busy' && p.end - now < 5 * MIN;
  const md = p.tech
    ? p.tech.power !== 'on' && p.status !== 'off'
      ? 'offp'
      : alertsOf(p).some((a) => a[0] !== 'b')
        ? 'warn'
        : ''
    : '';
  return `<button class="mt ${p.status} ${low ? 'low' : ''} ${dim ? 'dim' : ''} ${q && hit ? 'hit' : ''} ${SEL === p.id ? 'sel' : ''}" data-id="${p.id}" style="left:${x * MAP_CW + 3}px;top:${y * MAP_CH + 3}px" title="${p.id} · ${S.zones[p.zone].name}"><i class="zc" style="background:${ZCOL[p.zone]}"></i><b>${p.id}</b><span class="md ${md}"></span><span class="ms">${sub}</span></button>`;
}
function mapObj(o, i) {
  const d = OBJ[o.t],
    w = o.w || 1,
    h = o.h || 1;
  return `<div class="mo ${o.t}" data-oi="${i}" style="left:${o.x * MAP_CW + 3}px;top:${o.y * MAP_CH + 3}px;width:${w * MAP_CW - 6}px;height:${h * MAP_CH - 6}px" title="${o.text || d.n}">${o.t === 'label' ? o.text : `${IC(d.ic, 19)}${w > 1 ? `<span>${d.n}</span>` : ''}`}</div>`;
}
function mapWalls() {
  return S.layout.walls
    .map((w, i) => {
      const a = [w[0] * MAP_CW, w[1] * MAP_CH, w[2] * MAP_CW, w[3] * MAP_CH];
      return `<g data-wi="${i}"><line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" class="w1"/><line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" class="w2"/></g>`;
    })
    .join('');
}
function renderMap() {
  ensureLayout();
  const L = S.layout,
    host = $('#mapHost');
  if (!host) return;
  const W = L.cols * MAP_CW,
    H = L.rows * MAP_CH,
    sc = Math.min(1.15, (host.clientWidth - 2) / W);
  host.style.height = Math.ceil(H * sc + 2) + 'px';
  host.innerHTML = `<div class="map ${MAPEDIT ? 'edit tool-' + MAPTOOL : ''}" id="map" style="width:${W}px;height:${H}px;transform:scale(${sc})"><svg class="walls" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${mapWalls()}<line id="wallPrev" class="w1 prev" x1="0" y1="0" x2="0" y2="0" style="display:none"/></svg>${L.objs.map(mapObj).join('')}${S.pcs
    .filter((p) => L.pos[p.id])
    .map(mapTile)
    .join('')}<div class="mapghost" id="mapGhost" style="display:none"></div></div>`;
  host._sc = sc;
  const bar = $('#mapBar');
  if (bar)
    bar.innerHTML = MAPEDIT
      ? `<div class="seg" data-k="tool">${[
          ['move', 'Двигать'],
          ['wall', 'Рисовать стену'],
          ['erase', 'Удалить'],
        ]
          .map(([k, l]) => `<button data-v="${k}" class="${MAPTOOL === k ? 'active' : ''}">${l}</button>`)
          .join('')}</div>
    <span class="hint" style="margin:0 4px">Добавить:</span>${Object.entries(OBJ)
      .map(([k, d]) => `<button class="btn sm" data-add-obj="${k}">${IC(d.ic, 17)}${d.n}</button>`)
      .join('')}
    <span style="margin-left:auto;display:inline-flex;gap:6px;align-items:center"><span class="hint">Столбцы ${L.cols}</span><button class="btn sm" data-gs="c-" aria-label="Убрать столбец">−</button><button class="btn sm" data-gs="c+" aria-label="Добавить столбец">＋</button><span class="hint" style="margin-left:6px">Ряды ${L.rows}</span><button class="btn sm" data-gs="r-" aria-label="Убрать ряд">−</button><button class="btn sm" data-gs="r+" aria-label="Добавить ряд">＋</button></span>
    <div style="flex-basis:100%;display:flex;gap:8px;align-items:center"><span class="hint">${{ move: 'Перетащите ПК или объект на нужную клетку. ПК на занятую клетку меняются местами.', wall: 'Проведите мышкой по линиям сетки, чтобы нарисовать стену.', erase: 'Нажмите на стену или объект, чтобы удалить. ПК не удаляются.' }[MAPTOOL]}</span><span style="margin-left:auto"></span><button class="btn sm ghost" id="mapTpl">Вернуть шаблон</button><button class="btn sm" id="mapCancel">Отменить</button><button class="btn sm primary" id="mapDone">Сохранить расстановку</button></div>`
      : `<span class="hint" style="margin-right:auto">Нажмите на ПК, чтобы управлять им. Серая точка: ПК выключен, красная: требует внимания.</span><button class="btn sm" id="mapEdit">${IC('note', 17)}Изменить расстановку</button>`;
  bindMap();
}
function mapPt(e) {
  const m = $('#map'),
    r = m.getBoundingClientRect(),
    sc = $('#mapHost')._sc || 1;
  return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
}
function bindMap() {
  const m = $('#map'),
    L = S.layout;
  if (!m) return;
  if (!MAPEDIT) {
    m.querySelectorAll('.mt').forEach((b) => (b.onclick = () => openPC(b.dataset.id)));
    const eb = $('#mapEdit');
    if (eb)
      eb.onclick = () => {
        MAPEDIT = true;
        MAPTOOL = 'move';
        MAPSNAP = JSON.stringify(S.layout);
        closeDrawer();
        renderMap();
        toast('Режим расстановки', 'Перетаскивайте ПК, рисуйте стены и добавляйте двери');
      };
    return;
  }
  const bar = $('#mapBar');
  segBind(bar, (k, v) => {
    MAPTOOL = v;
    renderMap();
  });
  bar.querySelectorAll('[data-add-obj]').forEach(
    (b) =>
      (b.onclick = () => {
        const t = b.dataset.addObj;
        const place = (text) => {
          let spot = null;
          for (let y = 0; y < L.rows && !spot; y++)
            for (let x = 0; x < L.cols && !spot; x++) {
              if (
                !mapOcc(x, y) &&
                !L.objs.some((o) => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1))
              )
                spot = [x, y];
            }
          if (!spot) return toast('Нет свободной клетки', 'Добавьте столбец или ряд', 'warn');
          const o = { t, x: spot[0], y: spot[1] };
          if (['bar', 'cash', 'tv', 'sofa'].includes(t)) o.w = Math.min(2, L.cols - spot[0]);
          if (text) {
            o.text = text;
            o.w = Math.min(3, L.cols - spot[0]);
          }
          L.objs.push(o);
          MAPTOOL = 'move';
          renderMap();
          toast(`${OBJ[t].n}: добавлено`, 'Перетащите на нужное место');
        };
        if (t === 'label') {
          modal(
            'Подпись на карте',
            `<div class="field"><label>Текст, например «VIP-2» или «Комната PS5»</label><input id="lbT" maxlength="24" value="Новая зона"></div>`,
            `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="lbGo">Добавить</button>`,
          );
          $('#lbGo').onclick = () => {
            const v = $('#lbT').value.trim();
            closeModal();
            if (v) place(v);
          };
        } else place();
      }),
  );
  bar.querySelectorAll('[data-gs]').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.gs,
          isC = k[0] === 'c',
          inc = k[1] === '+',
          key = isC ? 'cols' : 'rows',
          nv = L[key] + (inc ? 1 : -1);
        if (nv < 8 || nv > 40) return toast('Такой размер не поддерживается', '', 'warn');
        if (!inc) {
          const lim = nv;
          const out =
            Object.values(L.pos).some((v) => (isC ? v[0] : v[1]) >= lim) ||
            L.objs.some((o) => (isC ? o.x + (o.w || 1) : o.y + (o.h || 1)) > lim);
          if (out)
            return toast(
              'Сначала освободите крайний ' + (isC ? 'столбец' : 'ряд'),
              'На нём стоят ПК или объекты',
              'warn',
            );
          L.walls = L.walls.filter((w) => (isC ? Math.max(w[0], w[2]) : Math.max(w[1], w[3])) <= lim);
        }
        L[key] = nv;
        renderMap();
      }),
  );
  $('#mapDone').onclick = () => {
    MAPEDIT = false;
    save();
    renderMap();
    toast('Расстановка сохранена', 'Так зал увидят все администраторы клуба');
  };
  $('#mapCancel').onclick = () => {
    S.layout = JSON.parse(MAPSNAP);
    MAPEDIT = false;
    renderMap();
    toast('Изменения отменены', '');
  };
  $('#mapTpl').onclick = () => {
    S.layout = defaultLayout();
    renderMap();
    toast('Шаблон восстановлен', 'Нажмите «Сохранить расстановку», чтобы оставить его');
  };
  m.onpointerdown = (e) => {
    if (e.button !== 0) return;
    const pt = mapPt(e);
    if (MAPTOOL === 'erase') {
      const g = e.target.closest('[data-wi]'),
        o = e.target.closest('[data-oi]');
      if (g) {
        L.walls.splice(+g.dataset.wi, 1);
        renderMap();
      } else if (o) {
        L.objs.splice(+o.dataset.oi, 1);
        renderMap();
      } else if (e.target.closest('.mt')) toast('ПК нельзя удалить с карты', 'Перетащите его на другое место', 'warn');
      return;
    }
    if (MAPTOOL === 'wall') {
      e.preventDefault();
      const sx = Math.round(pt.x / MAP_CW),
        sy = Math.round(pt.y / MAP_CH),
        pv = $('#wallPrev');
      let end = [sx, sy];
      const mv = (ev) => {
        const p = mapPt(ev);
        let ex = Math.round(p.x / MAP_CW),
          ey = Math.round(p.y / MAP_CH);
        ex = Math.max(0, Math.min(L.cols, ex));
        ey = Math.max(0, Math.min(L.rows, ey));
        if (Math.abs(ex - sx) >= Math.abs(ey - sy)) ey = sy;
        else ex = sx;
        end = [ex, ey];
        pv.style.display = '';
        pv.setAttribute('x1', sx * MAP_CW);
        pv.setAttribute('y1', sy * MAP_CH);
        pv.setAttribute('x2', ex * MAP_CW);
        pv.setAttribute('y2', ey * MAP_CH);
      };
      const up = () => {
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
        if (end[0] !== sx || end[1] !== sy) {
          L.walls.push([Math.min(sx, end[0]), Math.min(sy, end[1]), Math.max(sx, end[0]), Math.max(sy, end[1])]);
          renderMap();
        } else pv.style.display = 'none';
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
      return;
    }
    const el = e.target.closest('.mt,.mo');
    if (!el) return;
    e.preventDefault();
    const isPc = el.classList.contains('mt'),
      o = isPc ? null : L.objs[+el.dataset.oi],
      cur = isPc ? L.pos[el.dataset.id] : [o.x, o.y],
      w = isPc ? 1 : o.w || 1,
      h = isPc ? 1 : o.h || 1;
    const off = { x: pt.x - cur[0] * MAP_CW, y: pt.y - cur[1] * MAP_CH },
      gh = $('#mapGhost');
    let tgt = cur.slice(),
      moved = false;
    gh.style.width = w * MAP_CW - 6 + 'px';
    gh.style.height = h * MAP_CH - 6 + 'px';
    el.classList.add('drag');
    const mv = (ev) => {
      const p = mapPt(ev);
      const nx = p.x - off.x,
        ny = p.y - off.y;
      if (Math.abs(nx - cur[0] * MAP_CW) + Math.abs(ny - cur[1] * MAP_CH) > 4) moved = true;
      el.style.left = nx + 3 + 'px';
      el.style.top = ny + 3 + 'px';
      tgt = [
        Math.max(0, Math.min(L.cols - w, Math.round(nx / MAP_CW))),
        Math.max(0, Math.min(L.rows - h, Math.round(ny / MAP_CH))),
      ];
      gh.style.display = '';
      gh.style.left = tgt[0] * MAP_CW + 3 + 'px';
      gh.style.top = tgt[1] * MAP_CH + 3 + 'px';
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      if (moved) {
        if (isPc) {
          const id = el.dataset.id,
            other = mapOcc(tgt[0], tgt[1], id);
          if (other) L.pos[other[0]] = cur.slice();
          L.pos[id] = tgt;
        } else {
          o.x = tgt[0];
          o.y = tgt[1];
        }
      }
      renderMap();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };
}
window.addEventListener('resize', () => {
  if (S.view === 'hall' && S.hallMode === 'map') renderMap();
});
