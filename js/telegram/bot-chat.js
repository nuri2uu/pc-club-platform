/* ================= ЧАТ С БОТОМ (демо) ================= */
function defaultChat() {
  const t = Date.now() - 6 * MIN;
  return [
    { k: 'day', text: 'today' },
    { k: 'out', text: '/start', t },
    { k: 'in', t, text: 'start', kb: [['open', '']] },
  ];
}
function msgText(m) {
  if (m.text === 'start')
    return T(
      `Salom, <b>${NAME}</b>!\nЯ бронирую ПК в компьютерных клубах Ташкента. Выберите место, посмотрите его в 3D и оплатите через Click, Payme или Uzum. Билет и напоминание придут сюда.`,
      `Salom, <b>${NAME}</b>!\nMen Toshkent kompyuter klublarida joy bron qilaman. Joyni tanlang, uni 3D da ko‘ring va Click, Payme yoki Uzum orqali to‘lang. Chipta va eslatma shu yerga keladi.`,
    );
  if (m.text === 'day') return T('Сегодня', 'Bugun');
  if (m.key === 'bk') {
    const b = ST.bk.find((x) => x.id === m.bk) || m.snap,
      c = clubBy(b.club);
    return T(
      `<b>Бронь подтверждена</b>\n${c.name}, ${ZN(b.zone)}\n${dayLabel(b.from)}, ${hm(b.from)}–${hm(b.from + b.hours * HOUR)}\nКод для входа: <b>${b.code}</b>\nОплачено ${fm(b.total)} сум, ${b.method}`,
      `<b>Bron tasdiqlandi</b>\n${c.name}, ${ZN(b.zone)}\n${dayLabel(b.from)}, ${hm(b.from)}–${hm(b.from + b.hours * HOUR)}\nKirish kodi: <b>${b.code}</b>\nTo‘landi ${fm(b.total)} so‘m, ${b.method}`,
    );
  }
  if (m.key === 'rem') {
    const b = m.snap,
      c = clubBy(b.club);
    return T(
      `<b>Скоро ваша бронь</b>\n${c.name}, ${b.pc} в ${hm(b.from)}. ПК включится сам за 10 минут до начала. Покажите администратору код <b>${b.code}</b> или QR.`,
      `<b>Broningiz yaqinlashmoqda</b>\n${c.name}, ${b.pc} soat ${hm(b.from)} da. Kompyuter boshlanishidan 10 daqiqa oldin o‘zi yonadi. <b>${b.code}</b> kodini yoki QR ni administratorga ko‘rsating.`,
    );
  }
  if (m.key === 'cancel') {
    const b = m.snap;
    return T(
      `Бронь ${b.pc} отменена. ${fm(b.total)} сум вернулись на баланс.`,
      `${b.pc} broni bekor qilindi. ${fm(b.total)} so‘m balansga qaytdi.`,
    );
  }
  if (m.key === 'top')
    return T(
      `Баланс пополнен на <b>${fm(m.amount)} сум</b> через ${m.method}.\nТеперь на балансе ${fm(m.bal)} сум.`,
      `Balans ${m.method} orqali <b>${fm(m.amount)} so‘m</b>ga to‘ldirildi.\nBalansda ${fm(m.bal)} so‘m.`,
    );
  return m.text;
}
const KB = {
  open: ['pad', 'Открыть приложение', 'Ilovani ochish'],
  ticket: ['bookings', 'Билет', 'Chipta'],
  route: ['route', 'Как добраться', 'Qanday borish'],
  top: ['plus', 'Пополнить ещё', 'Yana to‘ldirish'],
};
const msgPic = (m) =>
  m.text === 'start' ? [IMG.hall_ca, ''] : m.key === 'bk' ? [zImg(clubBy(m.snap.club), m.snap.zone), m.snap.pc] : null;
function renderChat() {
  if (!ST.chat) {
    ST.chat = defaultChat();
    save();
  }
  const box = $('#msgs');
  box.innerHTML = ST.chat
    .map((m, i) => {
      if (m.k === 'day') return `<div class="day">${T('Сегодня', 'Bugun')}</div>`;
      const pic = msgPic(m),
        tm = `<span class="tm">${hm(m.t)}${m.k === 'out' ? IC('check', 14, 2.4) : ''}</span>`;
      return `<div class="msg ${m.k} ${pic ? 'ph' : ''}">${pic ? `<span class="im" style="background-image:url(${pic[0]})">${pic[1] ? `<span>${pic[1]}</span>` : ''}</span><div class="bd">${msgText(m)}${tm}</div>` : msgText(m) + tm}</div>${m.kb ? `<div class="kb ${m.kb.length === 1 ? 'one' : ''}">${m.kb.map(([a]) => `<button data-act="${a}" data-i="${i}">${IC(KB[a][0], 18)}${T(KB[a][1], KB[a][2])}</button>`).join('')}</div>` : ''}`;
    })
    .join('');
  box.scrollTop = box.scrollHeight;
  box.querySelectorAll('[data-act]').forEach(
    (b) =>
      (b.onclick = () => {
        const a = b.dataset.act,
          m = ST.chat[+b.dataset.i];
        if (a === 'open') openMini();
        if (a === 'ticket') {
          openMini();
          if (m.bk && ST.bk.find((x) => x.id === m.bk)) setTimeout(() => go('ticket', { id: m.bk }), 60);
        }
        if (a === 'route')
          TG.link(
            'https://yandex.uz/maps/?text=' + encodeURIComponent(clubBy((m.snap || {}).club || 'gz').name + ' Ташкент'),
          );
        if (a === 'top') {
          openMini();
          setTimeout(() => go('topup', {}), 60);
        }
      }),
  );
}
function botSay(m) {
  if (IN_TG) return;
  m.k = 'in';
  m.t = Date.now();
  ST.chat.push(m);
  save();
  renderChat();
  if ($('#mini').classList.contains('open')) {
    $('#toastT').innerHTML = msgText(m)
      .replace(/<[^>]+>/g, '')
      .split('\n')[0];
    toast();
  }
}
let tT;
function toast(text) {
  $('#toast').dataset.bot = text == null ? '1' : '';
  if (text != null) $('#toastT').textContent = text;
  const e = $('#toast');
  e.classList.add('show');
  clearTimeout(tT);
  tT = setTimeout(() => e.classList.remove('show'), 2800);
}
function openMini() {
  $('#mini').classList.add('open');
  if (!stack.length) go('home', {}, true);
  else render();
}
function closeMini() {
  $('#mini').classList.remove('open');
  TG.main(null);
  disposeV3();
}
