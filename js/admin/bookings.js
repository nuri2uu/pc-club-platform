/* ============ БРОНИ ============ */
function arrive(id) {
  const b = S.bookings.find((x) => x.id === id),
    p = pcById(b.pc),
    c = client(b.client);
  if (!needShift()) return;
  const price = priceFor(p.zone, b.hours),
    rest = Math.max(0, price - (b.prepaid || 0));
  p.status = 'busy';
  p.client = b.client;
  p.start = Date.now();
  p.end = Date.now() + b.hours * HOUR;
  p.paid = price;
  b.status = 'done';
  if (rest) addOp('Сеанс', rest, 'Наличные', `${p.id} · бронь · ${c ? c.name : ''}`);
  save();
  toast(`${c ? c.name : 'Гость'} за ${p.id}`, rest ? `Доплата ${fmt(rest)}` : 'Бронь была оплачена в приложении');
  closeModal();
  render();
  if (S.view === 'hall') openPC(p.id);
}
function cancelBooking(id) {
  const b = S.bookings.find((x) => x.id === id),
    c = client(b.client);
  modal(
    'Отменить бронь?',
    `<p>${c ? c.name : 'Гость'}, ${b.pc}, ${hm(b.from)}. ${b.prepaid ? `Предоплата <b>${fmt(b.prepaid)}</b> вернётся на баланс клиента.` : ''}</p>`,
    `<button class="btn" data-close-modal>Нет</button><button class="btn danger" id="cbGo">Отменить бронь</button>`,
  );
  $('#cbGo').onclick = () => {
    b.status = 'cancel';
    if (b.prepaid && c) c.balance += b.prepaid;
    const p = pcById(b.pc);
    if (p.status === 'booked') p.status = 'free';
    save();
    closeModal();
    closeDrawer();
    toast('Бронь отменена', c ? `Клиенту ушло уведомление в Telegram` : '');
    render();
  };
}
function newBookingModal(pcId) {
  const fr = S.pcs.filter((p) => p.status === 'free');
  modal(
    'Новая бронь',
    `<div class="field"><label>Клиент</label><select id="nbC">${S.clients.map((c) => `<option value="${c.id}">${c.name} · ${c.phone}</option>`).join('')}</select></div>
  <div class="kv" style="grid-template-columns:1fr 1fr 1fr"><div class="field" style="padding:0;background:none"><label>ПК</label><select id="nbP">${fr.map((p) => `<option ${p.id === pcId ? 'selected' : ''}>${p.id}</option>`).join('')}</select></div><div class="field" style="padding:0;background:none"><label>Время</label><input id="nbT" type="time" value="${hm(Date.now() + 60 * MIN)}"></div><div class="field" style="padding:0;background:none"><label>Часов</label><input id="nbH" type="number" min="1" max="12" value="2"></div></div>`,
    `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="nbGo">Забронировать</button>`,
  );
  $('#nbGo').onclick = () => {
    const [h, m] = $('#nbT').value.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    if (d < Date.now()) d.setDate(d.getDate() + 1);
    const p = pcById($('#nbP').value);
    if (!p) return;
    S.bookings.push({
      id: uid(),
      client: $('#nbC').value,
      pc: p.id,
      from: +d,
      hours: +$('#nbH').value || 1,
      status: 'confirmed',
      source: 'Администратор',
      prepaid: 0,
    });
    p.status = 'booked';
    save();
    closeModal();
    closeDrawer();
    toast(`${p.id} забронирован на ${$('#nbT').value}`, 'Клиенту отправлено напоминание');
    render();
  };
}
function vBook() {
  const act = S.bookings
    .filter((b) => b.status === 'new' || b.status === 'confirmed')
    .sort((a, b) => (a.status === 'new' ? -1 : 0) - (b.status === 'new' ? -1 : 0) || a.from - b.from);
  const past = S.bookings
    .filter((b) => b.status === 'done' || b.status === 'cancel')
    .slice(-8)
    .reverse();
  $('#view').innerHTML =
    `<div class="toolbar"><button class="btn primary" id="nbBtn">${IC('plus', 19, 2.2)}Новая бронь</button><button class="btn" id="simBtn">Показать бронь из приложения</button></div>
  ${
    act.length
      ? `<div class="bk">${act
          .map((b) => {
            const c = client(b.client);
            return `<div class="bkc ${b.status}"><div class="ph"><img src="${zoneImg(pcById(b.pc)?.zone)}" alt=""><b>${b.pc}</b><span class="tag ${b.status === 'new' ? 'o' : 'g'}">${b.status === 'new' ? 'Новая' : 'Подтверждена'}</span></div><div class="in"><div class="row"><span class="tmx">${hm(b.from)}</span><span class="hint">${b.hours} ч, ${b.source.toLowerCase()}</span></div><div class="row"><span><b>${c ? c.name : 'Гость'}</b><br><span class="hint">${c ? c.phone : ''}</span></span>${b.prepaid ? `<span class="tag g">Оплачено ${fmtN(b.prepaid)}</span>` : '<span class="tag">Оплата на месте</span>'}</div><div class="grid-btn">${b.status === 'new' ? `<button class="btn primary sm" data-ok="${b.id}">Подтвердить</button>` : `<button class="btn primary sm" data-arr="${b.id}">Гость пришёл</button>`}<button class="btn sm" data-cn="${b.id}">Отменить</button></div></div></div>`;
          })
          .join('')}</div>`
      : '<div class="card empty">Активных броней нет</div>'
  }
  <div class="card" style="margin-top:14px"><h3>История</h3>${past.length ? `<table><tr><th>ПК</th><th>Клиент</th><th>Время</th><th>Статус</th></tr>${past.map((b) => `<tr><td>${b.pc}</td><td>${client(b.client)?.name || 'Гость'}</td><td>${hm(b.from)}</td><td><span class="tag ${b.status === 'done' ? 'g' : 'r'}">${b.status === 'done' ? 'Пришёл' : 'Отменена'}</span></td></tr>`).join('')}</table>` : '<div class="empty">Пока пусто</div>'}</div>`;
  $('#nbBtn').onclick = () => newBookingModal();
  $('#simBtn').onclick = simBooking;
  $('#view')
    .querySelectorAll('[data-ok]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const x = S.bookings.find((y) => y.id === b.dataset.ok);
          x.status = 'confirmed';
          save();
          toast('Бронь подтверждена', 'Гость получил push-уведомление в приложении');
          render();
        }),
    );
  $('#view')
    .querySelectorAll('[data-arr]')
    .forEach((b) => (b.onclick = () => arrive(b.dataset.arr)));
  $('#view')
    .querySelectorAll('[data-cn]')
    .forEach((b) => (b.onclick = () => cancelBooking(b.dataset.cn)));
}
function simBooking() {
  const fr = S.pcs.filter((p) => p.status === 'free');
  if (!fr.length) return;
  const p = fr[Math.floor(Math.random() * fr.length)];
  const c = S.clients[Math.floor(Math.random() * S.clients.length)];
  const h = 1 + Math.floor(Math.random() * 3);
  S.bookings.push({
    id: uid(),
    client: c.id,
    pc: p.id,
    from: Date.now() + (20 + Math.floor(Math.random() * 60)) * MIN,
    hours: h,
    status: 'new',
    source: 'Приложение',
    prepaid: priceFor(p.zone, h),
  });
  p.status = 'booked';
  save();
  toast(`Новая бронь: ${p.id}`, `${c.name}, ${h} ч, оплачено через Payme`, 'warn');
  render();
}
