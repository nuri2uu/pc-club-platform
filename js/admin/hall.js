/* ============ ЗАЛ ============ */
let SEL = null;
function countBy() {
  const c = { free: 0, busy: 0, booked: 0, off: 0 };
  S.pcs.forEach((p) => c[p.status]++);
  return c;
}
function revenueShift() {
  return S.ops
    .filter(
      (o) =>
        o.t >= S.shift.openedAt &&
        o.type !== 'Открытие смены' &&
        o.type !== 'Инкассация' &&
        o.amount > 0 &&
        o.method !== 'Баланс',
    )
    .reduce((a, o) => a + o.amount, 0);
}
function cashInDrawer() {
  return S.ops.filter((o) => o.t >= S.shift.openedAt && o.method === 'Наличные').reduce((a, o) => a + o.amount, 0);
}
function vHall() {
  const c = countBy(),
    load = Math.round((c.busy / S.pcs.length) * 100);
  const q = ($('#gsearch').value || '').toLowerCase();
  const f = S.filter;
  const todayBk = S.bookings.filter((b) => b.status === 'confirmed' || b.status === 'new').length;
  const HM = S.hallMode || '3d';
  let html = `<div class="stats">
   <div class="stat"><div class="l">Загрузка зала</div><div class="v">${load}<small> %</small></div><div class="bar"><i style="width:${load}%"></i></div></div>
   <div class="stat"><div class="l">Выручка смены</div><div class="v">${fmt(revenueShift())}</div><div class="d">наличные, карта, онлайн</div></div>
   <div class="stat"><div class="l">Идут сеансы</div><div class="v">${c.busy}</div><div class="d">${S.pcs.filter((p) => p.status === 'busy' && p.end - Date.now() < 5 * MIN).length} закончатся за 5 минут</div></div>
   <div class="stat"><div class="l">Брони сегодня</div><div class="v">${todayBk}</div><div class="d">${((n) => (n ? n + ' ждут подтверждения' : 'все подтверждены'))(S.bookings.filter((b) => b.status === 'new').length)}</div></div>
  </div>
  <div class="toolbar">
   ${[
     ['all', 'Все', S.pcs.length, ''],
     ['free', t('free'), c.free, 'accent'],
     ['busy', t('busy'), c.busy, 'busy'],
     ['booked', t('booked'), c.booked, 'book'],
     ['off', t('off'), c.off, 'off'],
   ]
     .map(
       ([k, l, n, co]) =>
         `<button class="chip ${f === k ? 'active' : ''}" data-f="${k}">${co ? `<span class="dot" style="background:var(--${co})"></span>` : ''}${l}<span class="n">${n}</span></button>`,
     )
     .join('')}
   <span style="flex:1"></span><div class="seg" data-k="hm" id="hallMode"><button data-v="3d" class="${HM === '3d' ? 'active' : ''}">${IC('cube', 18)}3D</button><button data-v="map" class="${HM === 'map' ? 'active' : ''}">${IC('map', 18)}Карта</button><button data-v="list" class="${HM === 'list' ? 'active' : ''}">${IC('list', 18)}Список</button></div>
   <button class="btn primary" id="quickStart">${IC('play', 19)}Быстрый старт</button>
  </div>`;
  if (HM === '3d') html += hall3dHtml();
  else if (HM === 'map')
    html += `<div class="mapbar ${MAPEDIT ? 'editing' : ''}" id="mapBar"></div><div class="mapwrap" id="mapHost"></div>`;
  else
    Object.entries(S.zones).forEach(([zk, z]) => {
      const list = S.pcs.filter(
        (p) =>
          p.zone === zk &&
          (f === 'all' || p.status === f) &&
          (!q || p.id.toLowerCase().includes(q) || (p.client && client(p.client)?.name.toLowerCase().includes(q))),
      );
      if (!list.length) return;
      html += `<div class="zone"><div class="zone-h"><h3>${z.name}</h3><span>${z.desc}, ${fmt(z.price)} в час</span></div><div class="pcs">${list.map(pcTile).join('')}</div></div>`;
    });
  const keep = HM === '3d' && S3 && $('#hall3d') ? $('#hall3d') : null;
  if (!keep) drop3D();
  if (keep) keep.remove();
  $('#view').innerHTML = html;
  if (HM === '3d') mount3D(keep);
  $('#view')
    .querySelectorAll('[data-f]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          S.filter = b.dataset.f;
          save();
          vHall();
        }),
    );
  $('#view')
    .querySelectorAll('.pc')
    .forEach((b) => (b.onclick = () => openPC(b.dataset.id)));
  $('#hallMode').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.hallMode = b.dataset.v;
    if (S.hallMode !== 'map' && MAPEDIT) {
      S.layout = JSON.parse(MAPSNAP);
      MAPEDIT = false;
    }
    save();
    vHall();
  });
  if (HM === 'map') {
    $('#mapBar').className = 'mapbar' + (MAPEDIT ? ' editing' : '');
    renderMap();
  }
  $('#quickStart').onclick = () => {
    const p = S.pcs.find((p) => p.status === 'free' && p.zone === 'std') || S.pcs.find((p) => p.status === 'free');
    if (!p) return toast('Свободных ПК нет', 'Все места заняты', 'warn');
    openPC(p.id);
  };
}
function pcTile(p) {
  const now = Date.now();
  let who = '',
    tm = '',
    pb = '';
  if (p.status === 'busy') {
    const left = p.end - now,
      total = p.end - p.start;
    who = client(p.client)?.name || 'Гость';
    tm = dur(left);
    pb = `<div class="pb"><i style="width:${Math.max(0, (left / total) * 100)}%"></i></div>`;
  } else if (p.status === 'booked') {
    const b = S.bookings.find((b) => b.pc === p.id && (b.status === 'confirmed' || b.status === 'new'));
    who = b ? client(b.client)?.name || 'Гость' : '';
    tm = b ? 'в ' + hm(b.from) : '';
  } else if (p.status === 'free') {
    who = freeWho(p);
    tm = '';
  } else {
    who = 'Не работает';
  }
  const low = p.status === 'busy' && p.end - now < 5 * MIN;
  return `<button class="pc ${p.status} ${low ? 'low' : ''} ${SEL === p.id ? 'sel' : ''}" data-id="${p.id}"><div class="nm">${p.id}<span class="st">${t(p.status)}</span></div><div class="who">${who}</div><div class="pw${p.tech && p.tech.power === 'on' ? ' w' : ''}">${p.status === 'off' ? '' : shortAlert(p)}</div><div class="tm" data-tm="${p.id}">${tm}</div>${pb}${p.locked ? `<span class="lock">${IC('lock', 17)}</span>` : ''}</button>`;
}
function tickHall() {
  const now = Date.now();
  let ended = [];
  S.pcs.forEach((p) => {
    if (p.status === 'busy' && p.end <= now) {
      ended.push(p.id);
      p.status = 'free';
      delete p.client;
      delete p.end;
      delete p.start;
    }
  });
  if (ended.length) {
    save();
    ended.forEach((id) => toast(`Сеанс на ${id} завершён`, 'ПК заблокирован и готов к следующему гостю'));
    if (S.view === 'hall') vHall();
    renderTop();
    if (SEL && ended.includes(SEL)) openPC(SEL);
    return;
  }
  if (S.view === 'hall') {
    document.querySelectorAll('[data-mtm]').forEach((el) => {
      const p = pcById(el.dataset.mtm);
      if (!p || p.status !== 'busy') return;
      const left = p.end - now;
      el.textContent = dur(left);
      el.closest('.mt').classList.toggle('low', left < 5 * MIN);
    });
    S.pcs.forEach((p) => {
      if (p.status !== 'busy') return;
      const el = document.querySelector(`[data-tm="${p.id}"]`);
      if (!el) return;
      const left = p.end - now;
      el.textContent = dur(left);
      const tile = el.closest('.pc');
      const bar = tile.querySelector('.pb i');
      if (bar) bar.style.width = Math.max(0, (left / (p.end - p.start)) * 100) + '%';
      tile.classList.toggle('low', left < 5 * MIN);
    });
  }
  if (S.view === 'hall') tick3D();
  if (SEL) {
    const el = $('#drTime');
    const p = pcById(SEL);
    if (el && p && p.status === 'busy') el.textContent = dur(p.end - now);
  }
}
function priceFor(zone, hours) {
  return S.zones[zone].price * hours;
}
function openPC(id) {
  if (MAPEDIT) return;
  TECH_OPEN = null;
  SEL = id;
  focus3D(id);
  document.querySelectorAll('.mt').forEach((e) => e.classList.toggle('sel', e.dataset.id === id));
  document.querySelectorAll('.pc').forEach((e) => e.classList.toggle('sel', e.dataset.id === id));
  const p = pcById(id),
    z = S.zones[p.zone];
  const head = `${p.id} <span class="tag ${p.status === 'free' ? 'g' : p.status === 'busy' ? 'b' : p.status === 'booked' ? 'o' : ''}">${t(p.status)}</span>`;
  if (p.status === 'free') {
    const pk = S.packages.filter((x) => x.zone === p.zone);
    drawer(
      head,
      `<div class="hint">${z.name}, ${z.desc}</div>
    <div class="field"><label>Клиент</label><select id="stClient"><option value="">Гость без аккаунта</option>${S.clients.map((c) => `<option value="${c.id}">${c.name} · баланс ${fmtN(c.balance)}</option>`).join('')}</select></div>
    <div class="field"><label>Время</label><div class="seg" data-k="h">${[0.5, 1, 2, 3, 5].map((h, i) => `<button data-v="${h}" class="${i === 1 ? 'active' : ''}">${h < 1 ? '30 мин' : h + ' ч'}</button>`).join('')}${pk.map((x) => `<button data-v="pk:${x.id}">${x.name}</button>`).join('')}</div></div>
    <div class="field"><label>Оплата</label>${methodSeg('method', true)}</div>
    <div class="total"><span>К оплате</span><b id="stTotal"></b></div>
    <button class="btn primary" id="stGo" style="height:54px;font-size:16px;border-radius:27px">${IC('play', 20)}Начать сеанс</button>
    <div class="grid-btn"><button class="btn" id="pcRepair">В ремонт</button><button class="btn" id="pcBook">Забронировать</button></div>
    <button class="btn ghost" data-tech="${p.id}">${IC('monitor', 19)}Мониторинг и управление ПК</button>`,
    );
    const body = $('#drBody');
    const calc = () => {
      const v = segVal(body, 'h');
      let price, hours;
      if (String(v).startsWith('pk:')) {
        const x = S.packages.find((x) => 'pk:' + x.id === v);
        price = x.price;
        hours = x.hours;
      } else {
        hours = +v;
        price = priceFor(p.zone, hours);
      }
      $('#stTotal').textContent = fmt(price);
      return { price, hours };
    };
    segBind(body, calc);
    calc();
    $('#stClient').onchange = () => {
      const c = client($('#stClient').value);
      const want = c && c.balance >= calc().price ? 'Баланс' : 'Наличные';
      body
        .querySelectorAll('.seg[data-k="method"] button')
        .forEach((b) => b.classList.toggle('active', b.dataset.v === want));
      if (c)
        toast(
          c.name,
          `Баланс ${fmt(c.balance)}${want === 'Баланс' ? ' · спишем с баланса' : ' · не хватает, оплата наличными'}`,
        );
    };
    $('#stGo').onclick = () => {
      if (!needShift()) return;
      const { price, hours } = calc();
      const m = segVal(body, 'method');
      const cid = $('#stClient').value;
      if (m === 'Баланс') {
        const c = client(cid);
        if (!c) return toast('Выберите клиента', 'Оплата с баланса доступна только клиентам с аккаунтом', 'warn');
        if (c.balance < price)
          return toast('Не хватает баланса', `У ${c.name} ${fmt(c.balance)}, нужно ${fmt(price)}`, 'err');
        c.balance -= price;
      }
      p.status = 'busy';
      p.client = cid || null;
      p.start = Date.now();
      p.end = Date.now() + hours * HOUR;
      p.paid = price;
      p.locked = false;
      addOp(
        'Сеанс',
        price,
        m,
        `${p.id} · ${hours < 1 ? '30 мин' : hours + ' ч'}${cid ? ' · ' + client(cid).name : ''}`,
      );
      toast(`Сеанс на ${p.id} начат`, `${hours < 1 ? '30 минут' : hours + ' ч'} · ${fmt(price)} · ${m}`);
      if (m !== 'Баланс') receipt([{ n: `Игровое время ${z.name}, ${hours} ч`, q: 1, p: price }], m, price);
      render();
      openPC(p.id);
    };
    $('#pcRepair').onclick = () => {
      p.status = 'off';
      save();
      toast(`${p.id} отправлен в ремонт`, 'Гости не смогут его выбрать');
      render();
      openPC(p.id);
    };
    $('#pcBook').onclick = () => newBookingModal(p.id);
  } else if (p.status === 'busy') {
    const c = client(p.client);
    drawer(
      head,
      `<div class="big-time" id="drTime">${dur(p.end - Date.now())}</div>
    <div class="kv"><div><div class="l">Клиент</div><div class="v">${c ? c.name : 'Гость'}</div></div><div><div class="l">Баланс</div><div class="v">${c ? fmt(c.balance) : '—'}</div></div><div><div class="l">Начало</div><div class="v">${hm(p.start)}</div></div><div><div class="l">Конец</div><div class="v">${hm(p.end)}</div></div><div><div class="l">Оплачено</div><div class="v">${fmt(p.paid || 0)}</div></div><div><div class="l">Зона</div><div class="v">${z.name}</div></div></div>
    <div class="field"><label>Добавить время</label><div class="grid-btn"><button class="btn" data-add="0.5">+30 мин · ${fmtN(priceFor(p.zone, 0.5))}</button><button class="btn" data-add="1">+1 час · ${fmtN(priceFor(p.zone, 1))}</button></div></div>
    <div class="field"><label>Управление ПК</label><div class="grid-btn">
      <button class="btn" id="pcMsg">Сообщение на экран</button>
      <button class="btn" id="pcMove">Пересадить</button>
      <button class="btn" id="pcLock">${p.locked ? 'Разблокировать' : 'Пауза (блок)'}</button>
      <button class="btn" id="pcReboot">Перезагрузить</button>
      <button class="btn" id="pcSell">Продать из бара</button>
      <button class="btn danger" id="pcStop">Завершить сеанс</button>
    </div></div>
    <button class="btn ghost" data-tech="${p.id}">${IC('monitor', 19)}Экран гостя, температура и процессы</button>`,
    );
    $('#drBody')
      .querySelectorAll('[data-add]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (!needShift()) return;
            const h = +b.dataset.add,
              price = priceFor(p.zone, h);
            if (c && c.balance >= price) {
              c.balance -= price;
              addOp('Продление', price, 'Баланс', `${p.id} +${h < 1 ? '30 мин' : h + ' ч'}`);
            } else addOp('Продление', price, 'Наличные', `${p.id} +${h < 1 ? '30 мин' : h + ' ч'}`);
            p.end += h * HOUR;
            p.paid = (p.paid || 0) + price;
            save();
            toast(
              `${p.id}: добавлено ${h < 1 ? '30 минут' : '1 час'}`,
              c && c.balance >= 0 ? 'Списано с баланса или принято наличными' : '',
            );
            render();
            openPC(p.id);
          }),
      );
    $('#pcStop').onclick = () => {
      const left = p.end - Date.now();
      const refund = Math.floor(((left / HOUR) * S.zones[p.zone].price) / 1000) * 1000;
      modal(
        `Завершить сеанс на ${p.id}?`,
        `<p>Осталось ${dur(left)}. ${c && refund > 0 ? `На баланс ${c.name} вернётся <b>${fmt(refund)}</b>.` : 'Неиспользованное время гостю без аккаунта не возвращается.'}</p>`,
        `<button class="btn" data-close-modal>Отмена</button><button class="btn danger" id="cStop">Завершить</button>`,
      );
      $('#cStop').onclick = () => {
        if (c && refund > 0) {
          c.balance += refund;
        }
        p.status = 'free';
        delete p.client;
        delete p.end;
        delete p.start;
        p.locked = false;
        save();
        closeModal();
        toast(`Сеанс на ${p.id} завершён`, c && refund > 0 ? `Возврат ${fmt(refund)} на баланс` : 'ПК заблокирован');
        render();
        openPC(p.id);
      };
    };
    $('#pcLock').onclick = () => {
      p.locked = !p.locked;
      save();
      toast(p.locked ? `${p.id} на паузе` : `${p.id} разблокирован`, p.locked ? 'Экран заблокирован, время идёт' : '');
      render();
      openPC(p.id);
    };
    $('#pcReboot').onclick = () => bulk('reboot', [p.id]);
    $('#pcMsg').onclick = () => {
      modal(
        `Сообщение на ${p.id}`,
        `<div class="field"><label>Текст увидит гость поверх игры</label><textarea id="msgT" rows="3">Ваш заказ готов, подойдите к стойке</textarea></div><div class="seg" data-k="tpl"><button data-v="Осталось 5 минут, продлить можно у администратора">5 минут</button><button data-v="Пожалуйста, потише">Потише</button><button data-v="Ваш заказ готов, подойдите к стойке" class="active">Заказ готов</button></div>`,
        `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="msgGo">Отправить</button>`,
      );
      segBind($('#modal'), (k, v) => ($('#msgT').value = v));
      $('#msgGo').onclick = () => {
        closeModal();
        toast(`Сообщение на ${p.id} отправлено`, $('#msgT').value);
      };
    };
    $('#pcMove').onclick = () => {
      const fr = S.pcs.filter((x) => x.status === 'free' && x.zone === p.zone);
      if (!fr.length) return toast('Нет свободных ПК в этой зоне', '', 'warn');
      modal(
        `Пересадить с ${p.id}`,
        `<div class="field"><label>Новый ПК (${z.name})</label><select id="mvTo">${fr.map((x) => `<option>${x.id}</option>`).join('')}</select></div><div class="hint">Время и баланс переносятся. Игровые сохранения подтянутся с сервера.</div>`,
        `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="mvGo">Пересадить</button>`,
      );
      $('#mvGo').onclick = () => {
        const to = pcById($('#mvTo').value);
        Object.assign(to, { status: 'busy', client: p.client, start: p.start, end: p.end, paid: p.paid });
        p.status = 'free';
        delete p.client;
        delete p.end;
        delete p.start;
        save();
        closeModal();
        toast(`Гость пересажен на ${to.id}`, '');
        render();
        openPC(to.id);
      };
    };
    $('#pcSell').onclick = () => {
      go('bar');
      CART_TARGET = p.id;
      vBar();
    };
  } else if (p.status === 'booked') {
    const b = S.bookings.find((b) => b.pc === p.id && (b.status === 'confirmed' || b.status === 'new'));
    const c = b && client(b.client);
    drawer(
      head,
      `<div class="kv"><div><div class="l">Гость</div><div class="v">${c ? c.name : '—'}</div></div><div><div class="l">Телефон</div><div class="v">${c ? c.phone : '—'}</div></div><div><div class="l">Начало</div><div class="v">${b ? hm(b.from) : '—'}</div></div><div><div class="l">Длительность</div><div class="v">${b ? b.hours + ' ч' : '—'}</div></div><div><div class="l">Источник</div><div class="v">${b ? b.source : '—'}</div></div><div><div class="l">Предоплата</div><div class="v">${b && b.prepaid ? fmt(b.prepaid) : 'нет'}</div></div></div>
    <button class="btn primary" id="bkArrive" style="height:54px;font-size:16px;border-radius:27px">Гость пришёл, начать сеанс</button>
    <button class="btn danger" id="bkCancel">Отменить бронь</button>
    <button class="btn ghost" data-tech="${p.id}">${IC('monitor', 19)}Мониторинг и управление ПК</button>`,
    );
    $('#bkArrive').onclick = () => b && arrive(b.id);
    $('#bkCancel').onclick = () => b && cancelBooking(b.id);
  } else {
    drawer(
      head,
      `<div class="hint">ПК отмечен как неисправный. Гости и приложение его не видят.</div>
    <div class="field"><label>Заметка техника</label><textarea rows="3" id="offNote">${p.note || 'Не включается видеокарта, ждём мастера'}</textarea></div>
    <div class="grid-btn"><button class="btn" id="wol">Включить по сети</button><button class="btn primary" id="fixed">Починили, вернуть в зал</button></div>
    <button class="btn ghost" data-tech="${p.id}">${IC('monitor', 19)}Диагностика: железо, температура</button>`,
    );
    $('#offNote').onchange = (e) => {
      p.note = e.target.value;
      save();
    };
    $('#wol').onclick = () => bulk('on', [p.id]);
    $('#fixed').onclick = () => {
      p.status = 'free';
      save();
      toast(`${p.id} снова в зале`, '');
      render();
      openPC(p.id);
    };
  }
}
