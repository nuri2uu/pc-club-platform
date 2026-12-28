/* ================= ЭКРАНЫ ================= */
function dayLabel(t) {
  const d = new Date(t),
    n = new Date();
  const dd = Math.round((new Date(d.toDateString()) - new Date(n.toDateString())) / 86400000);
  return dd === 0
    ? T('Сегодня', 'Bugun')
    : dd === 1
      ? T('Завтра', 'Ertaga')
      : LANG === 'uz'
        ? d.getDate() +
          '-' +
          ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'][d.getMonth()]
        : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
function cdText(ms) {
  if (ms <= 0) return T('идёт', 'davom etmoqda');
  const h = Math.floor(ms / HOUR),
    m = Math.floor((ms % HOUR) / MIN),
    s = Math.floor((ms % MIN) / 1000);
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
const activeBk = () =>
  ST.bk.filter((b) => b.status === 'active' && b.from + b.hours * HOUR > Date.now()).sort((a, b) => a.from - b.from);

const sumW = () => T('сум', 'so‘m'),
  perH = () => T('сум/ч', 'so‘m/soat');
function vHome(p, v) {
  const a = activeBk()[0],
    n = ST.bk.filter((b) => b.status === 'active').length;
  v.innerHTML = `<div class="pg">
   <div class="wal"><div><div class="l">${T('Баланс', 'Balans')}<i>${IC('starF', 14)}${fm(ST.bonus)}</i></div><div class="n">${fm(ST.bal)} <small>${sumW()}</small></div></div><button class="btn" id="hTop">${IC('plus', 19, 2.2)}${T('Пополнить', 'To‘ldirish')}</button></div>
   ${a ? `<button class="act" data-t="${a.id}"><div class="pc">${a.pc}</div><div><b>${clubBy(a.club).name}</b><span>${dayLabel(a.from)}, ${hm(a.from)}–${hm(a.from + a.hours * HOUR)}</span></div><div class="cd"><span data-cd="${a.from}">${cdText(a.from - Date.now())}</span><small>${T('до начала', 'boshlanishigacha')}</small></div></button>` : ''}
   <div class="sec-h">${T('Клубы рядом', 'Yaqin klublar')}</div>
   ${CLUBS.map((c) => ph(IMG[c.img], 'club dk', `<div class="tp"><span class="pill"><span class="dotp"></span>${freeN(c)} ${T('свободно', 'bo‘sh')}</span><span class="pill">${IC('starF', 14)}${rate(c)}</span></div><div class="bt"><div><b>${c.name}</b><span>${c.area[LANG]} · ${c.dist} ${T('км', 'km')}</span></div><div class="p"><span>${T('от', 'dan')}</span><b>${fm(Math.min(...Object.values(c.zones).map((z) => z.price)))}</b></div></div>`, 'button', `data-c="${c.id}"`)).join('')}
   <div class="sec">
    <button class="row" id="hBk">${IC('bookings', 24)}<span class="t"><b>${T('Мои брони', 'Mening bronlarim')}</b></span><span class="v">${n || ''}</span><span class="chev">${IC('chev', 18)}</span></button>
    <button class="row" id="hInv">${IC('gift', 24)}<span class="t"><b>${T('Позвать друга', 'Do‘stni chaqirish')}</b><span>${T('вам обоим по 10 000 бонусов', 'ikkalangizga 10 000 bonus')}</span></span><span class="chev">${IC('chev', 18)}</span></button>
    <button class="row" id="hNot">${IC('bell', 24)}<span class="t"><b>${T('Сообщения от бота', 'Bot xabarlari')}</b><span>${T('билет и напоминание за 30 минут', 'chipta va 30 daqiqa oldin eslatma')}</span></span><span class="sw ${ST.write ? 'on' : ''}"></span></button>
    <button class="row" id="hLang">${IC('globe', 24)}<span class="t"><b>${T('Язык', 'Til')}</b></span><span class="v">${LANG === 'uz' ? 'O‘zbekcha' : 'Русский'}</span></button>
   </div>
  </div>`;
  v.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => go('club', { id: b.dataset.c })));
  const at = v.querySelector('[data-t]');
  if (at) at.onclick = () => go('ticket', { id: at.dataset.t });
  $('#hTop').onclick = () => go('topup', {});
  $('#hInv').onclick = () =>
    TG.share(
      T(
        'Бронирую ПК в клубах прямо в Telegram. Держи 10 000 бонусов на первую игру',
        'Klublarda joyni to‘g‘ridan-to‘g‘ri Telegramda bron qilaman. Birinchi o‘yin uchun 10 000 bonus',
      ),
    );
  $('#hBk').onclick = () => go('bookings', {});
  $('#hNot').onclick = () => {
    const sc = v.scrollTop,
      re = () => {
        vHome(p, v);
        v.scrollTop = sc;
      };
    if (ST.write) {
      ST.write = false;
      save();
      re();
    } else {
      ST.write = null;
      TG.requestWrite().then(re);
    }
  };
  $('#hLang').onclick = () => setLang(LANG === 'uz' ? 'ru' : 'uz');
  TG.main(T('Забронировать ПК', 'Joy bron qilish'), () => go('club', { id: CLUBS[0].id }), { shine: true });
}
function vBookings(p, v) {
  const list = ST.bk.slice().sort((a, b) => b.from - a.from);
  v.innerHTML = `<div class="pg"><h2>${T('Мои брони', 'Mening bronlarim')}</h2>
  ${
    list.length
      ? list
          .map((b) => {
            const c = clubBy(b.club),
              on = b.status === 'active';
            return `<button class="bk ${on ? '' : 'off'}" data-t="${b.id}"><img src="${zImg(c, b.zone)}" alt=""><span class="t"><b>${b.pc}</b><span>${c.name}</span><span>${dayLabel(b.from)}, ${hm(b.from)}, ${b.hours} ${T('ч', 'soat')}</span></span><span class="v">${on ? T('Активна', 'Faol') : T('Отменена', 'Bekor')}</span></button>`;
          })
          .join('')
      : `<div class="empty">${ph(IMG.hall_ca, 'e', '')}<b>${T('Пока нет броней', 'Hozircha bron yo‘q')}</b><p>${T('Выберите клуб и место', 'Klub va joyni tanlang')}</p></div>`
  }</div>`;
  v.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => go('ticket', { id: b.dataset.t })));
  if (!list.length) TG.main(T('Найти клуб', 'Klub topish'), home);
}
function vClub(p, v) {
  const c = clubBy(p.args.id),
    zs = Object.keys(c.zones);
  p.args.zone = p.args.zone || (c.zones.vip.room ? 'vip' : zs[0]);
  const z = p.args.zone,
    zc = ZC[z],
    room = roomOf(c, z),
    sp = (c.spec && c.spec[z]) || ZSPEC[z];
  const seats = SEATS[c.id][z].map((s) => ({ ...s, mine: mineSeat(c.id, s.id) }));
  v.innerHTML = `<div class="pg">
   ${ph(zImg(c, z), 'hero dk', `<div class="t"><h2>${c.name}</h2><span>${IC('starF', 15)}${rate(c)} · ${c.area[LANG]} · 24/7</span></div>`)}
   <div class="zones">${zs.map((k) => ph(zImg(c, k), 'zone ' + (k === z ? 'on' : ''), `<div><b>${ZN(k)}</b><span>${fm(c.zones[k].price)} ${perH()}</span><span>${freeIn(c, k)} ${T('свободно', 'bo‘sh')}</span></div>`, 'button', `style="--zc:${ZC[k]}" data-z="${k}"`)).join('')}</div>
   <div class="hall" style="--zc:${zc}"><div class="hh"><div><b>${T('Схема зала', 'Zal sxemasi')}</b><span>${sp[0]}, ${sp[1]}</span></div><button class="b3d" id="c3d">${IC('cube', 19)}${p.args.sel ? T(p.args.sel + ' в 3D', p.args.sel + ' 3D da') : T('Зал в 3D', 'Zal 3D da')}</button></div>${floorPlan(room, seats, { sel: p.args.sel, bar: T('Бар', 'Bar'), wall: T('LED-экран', 'LED ekran'), lounge: T('Лаунж', 'Launj') })}
   <div class="legend"><span><i style="background:color-mix(in srgb,${zc} 25%,transparent);box-shadow:inset 0 0 0 1.5px ${zc}"></i>${T('Свободно', 'Bo‘sh')}</span><span><i style="background:color-mix(in srgb,var(--text) 14%,transparent)"></i>${T('Занято', 'Band')}</span><span><i style="background:var(--text)"></i>${T('Ваш выбор', 'Tanlov')}</span></div></div>
  </div>`;
  v.querySelectorAll('[data-z]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.z === z) return;
        p.args.zone = b.dataset.z;
        p.args.sel = null;
        TG.hap('sel');
        const sc = v.scrollTop;
        vClub(p, v);
        v.querySelector('.pg').style.animation = 'none';
        v.scrollTop = sc;
      }),
  );
  v.querySelectorAll('[data-seat]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.seat;
        if (mineSeat(c.id, id)) {
          const bk = ST.bk.find((x) => x.status === 'active' && x.club === c.id && x.pc === id);
          if (bk) go('ticket', { id: bk.id });
          return;
        }
        p.args.sel = id;
        TG.hap('sel');
        const sc = v.scrollTop;
        vClub(p, v);
        v.querySelector('.pg').style.animation = 'none';
        v.scrollTop = sc;
      }),
  );
  $('#c3d').onclick = () => go('v3d', { club: c.id, zone: z, pc: p.args.sel || null });
  if (p.args.sel)
    TG.main(T(`Забронировать ${p.args.sel}`, `${p.args.sel} ni bron qilish`), () =>
      go('book', { club: c.id, zone: z, pc: p.args.sel }),
    );
  else TG.main(T('Выберите место на схеме', 'Sxemada joyni tanlang'), () => TG.hap('warning'), { disabled: true });
}
let S3 = null;
function disposeV3() {
  if (S3) {
    try {
      S3.dispose();
    } catch (e) {}
    S3 = null;
  }
}
function vV3d(p, v) {
  const c = clubBy(p.args.club),
    z = p.args.zone,
    room = roomOf(c, z),
    sp = (c.spec && c.spec[z]) || ZSPEC[z],
    seats = SEATS[c.id][z];
  v.innerHTML = `<div class="pg full"><div class="v3" id="v3"><div class="ld" id="v3ld">${T('Включаем свет в зале', 'Zalda chiroq yoqilmoqda')}</div></div><div class="seatbar" id="v3bar"></div><div class="spx"><span>${IC('gpu', 19)}${sp[0]}</span><span>${IC('monitor', 19)}${sp[1]}</span><span>${IC('chair', 19)}${sp[2]}</span></div></div>`;
  const bar = () => {
    const pc = p.args.pc,
      s = pc && seats.find((x) => x.id === pc),
      own = pc && mineSeat(c.id, pc);
    $('#v3bar').innerHTML = pc
      ? `<div><div class="id">${pc}</div><div class="s">${c.name}, ${ZN(z)}</div></div><div class="p">${fm(c.zones[z].price)}<small>${perH()}</small></div>`
      : `<div><div class="id">${ZN(z)}</div><div class="s">${c.name}, ${freeIn(c, z)} ${T('свободно', 'bo‘sh')}</div></div><div class="p">${fm(c.zones[z].price)}<small>${perH()}</small></div>`;
    if (pc && !own && !s.busy)
      TG.main(T(`Забронировать ${pc}`, `${pc} ni bron qilish`), () => go('book', { club: c.id, zone: z, pc }), {
        shine: true,
      });
    else if (!pc)
      TG.main(T('Выберите место в зале', 'Zalda joyni tanlang'), () => TG.hap('warning'), { disabled: true });
    else TG.main(null);
  };
  bar();
  setTimeout(() => {
    if (cur() !== p) return;
    const box = $('#v3');
    if (!window.Maydon3D || !Maydon3D.supported()) {
      $('#v3ld').textContent = T('3D не поддерживается на этом устройстве', 'Bu qurilmada 3D ishlamaydi');
      return;
    }
    try {
      S3 = Maydon3D.mount(box, {
        club: c.name,
        zone: z,
        room: c.zones[z].room,
        logo: c.logo ? window.GZ_LOGO : null,
        accent: room === 'hall' ? c.acc : null,
        pc: p.args.pc,
        noSeat: !p.args.pc,
        mode: p.args.pc ? 'pov' : 'hall',
        lang: LANG,
        top: 12,
        bottom: 34,
        seats: seats.map((s) => {
          const m = mineSeat(c.id, s.id);
          return { id: s.id, busy: s.busy && !m, mine: m };
        }),
        specs: { tower: sp[0] + T(', 32 ГБ', ', 32 GB'), monitor: '27″, ' + sp[1] },
        greeting: 'Salom, ' + NAME + '!',
        line: T('Ваше место готово. Приятной игры', 'Joyingiz tayyor. Yaxshi o‘yin!'),
        onSeat: (id) => {
          p.args.pc = id;
          const pr = stack[stack.length - 2];
          if (pr && pr.name === 'club') {
            pr.args.sel = mineSeat(c.id, id) ? null : id;
            pr.args.zone = z;
          }
          TG.hap('sel');
          bar();
        },
      });
      setTimeout(() => {
        const l = $('#v3ld');
        if (l) l.remove();
      }, 300);
    } catch (e) {
      console.error(e);
      $('#v3ld').textContent = T('3D не загрузился', '3D yuklanmadi');
    }
  }, 250);
}
function priceOf(p) {
  const c = clubBy(p.args.club),
    z = p.args.zone,
    price = c.zones[z].price;
  const night = p.args.hours === 'night',
    hours = night ? 8 : p.args.hours;
  const base = price * hours;
  let disc = 0;
  if (night) disc = base - Math.round((price * 4.5) / 1000) * 1000;
  else if (hours >= 3) disc = Math.round((base * 0.1) / 1000) * 1000;
  const after = base - disc;
  const bonus = p.args.useBonus ? Math.min(ST.bonus, Math.floor((after * 0.2) / 1000) * 1000) : 0;
  return { hours, base, disc, bonus, total: after - bonus, night };
}

function vBook(p, v) {
  const c = clubBy(p.args.club),
    z = p.args.zone;
  const a = p.args;
  a.day = a.day ?? 0;
  a.hours = a.hours ?? 2;
  a.method = a.method || 'bal';
  a.useBonus = a.useBonus ?? false;
  const now = new Date();
  const startH = a.day === 0 ? now.getHours() + 1 : 10;
  const r = rnd(a.pc.charCodeAt(a.pc.length - 1) * 17 + a.day * 5);
  const slots = Array.from({ length: 10 }, (_, i) => {
    const h = (startH + i) % 24;
    return { h, busy: r() < 0.2 };
  });
  if (a.slot == null || !slots.some((s) => s.h === a.slot && !s.busy))
    a.slot = (slots.find((s) => !s.busy) || slots[0]).h;
  if (a.hours === 'night') a.slot = 0;
  const pr = priceOf(p);
  const M = [
    ['bal', T('Баланс', 'Balans'), fm(ST.bal) + ' ' + sumW()],
    ['Click', 'Click', T('счёт в Telegram', 'Telegramdagi hisob')],
    ['Payme', 'Payme', T('счёт в Telegram', 'Telegramdagi hisob')],
    ['Uzum', 'Uzum Bank', T('в приложении Uzum', 'Uzum ilovasida')],
  ];
  v.innerHTML = `<div class="pg">
   ${ph(zImg(c, z), 'seatcard dk', `<div class="in"><b>${a.pc}</b><span>${c.name}, ${ZN(z)}</span></div><button class="b3d" id="b3d">${IC('cube', 18)}3D</button>`)}
   <div class="sec-h">${T('Когда', 'Qachon')}</div>
   <div class="chips">${[0, 1, 2]
     .map((i) => {
       const d = new Date();
       d.setDate(d.getDate() + i);
       return `<button class="chip ${a.day === i ? 'on' : ''}" data-d="${i}">${i === 0 ? T('Сегодня', 'Bugun') : i === 1 ? T('Завтра', 'Ertaga') : LANG === 'uz' ? ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'][d.getDay()] + ', ' + d.getDate() : d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' })}</button>`;
     })
     .join('')}</div>
   <div class="chips">${a.hours === 'night' ? `<button class="chip tm on">00:00</button>` : slots.map((s) => `<button class="chip tm ${a.slot === s.h ? 'on' : ''}" data-sl="${s.h}" ${s.busy ? 'disabled' : ''}>${pad(s.h)}:00</button>`).join('')}</div>
   <div class="sec-h">${T('Сколько играть', 'Necha soat')}</div>
   <div class="chips">${[1, 2, 3, 5, 'night'].map((h) => `<button class="chip ${a.hours === h ? 'on' : ''}" data-h="${h}">${h === 'night' ? IC('moon', 17) + T('Ночь 00–08', 'Tun 00–08') : h + ' ' + T('ч', 'soat')}${h === 3 || h === 5 ? '<small>−10%</small>' : ''}</button>`).join('')}</div>
   <div class="sec-h">${T('Оплата', 'To‘lov')}</div>
   <div class="sec">${M.map(([k, n, s]) => `<button class="row ${a.method === k ? 'on' : ''}" data-m="${k}"><span class="lg" style="background:${k === 'bal' ? 'var(--acc)' : PAYC[k][0]};${k === 'bal' ? 'color:var(--accT)' : ''}">${k === 'bal' ? IC('wallet', 21) : PAYC[k][1]}</span><span class="t"><b>${n}</b><span>${s}</span></span><span class="radio">${IC('check', 16, 2.6)}</span></button>`).join('')}</div>
   <div class="sec"><button class="row" id="bBonus">${IC('starF', 22).replace('<svg', '<svg style="color:var(--gold)"')}<span class="t"><b>${T('Списать бонусы', 'Bonuslarni ishlatish')}</b><span>${T('до 20%, у вас', '20% gacha, sizda')} ${fm(ST.bonus)}</span></span><span class="sw ${a.useBonus ? 'on' : ''}"></span></button></div>
   <div class="sec"><div class="sum" style="padding-top:14px"><span>${pr.night ? T('Ночь, 8 ч', 'Tun, 8 soat') : pr.hours + ' ' + T('ч', 'soat')} × ${fm(c.zones[z].price)}</span><span>${fm(pr.base)}</span></div>${pr.disc ? `<div class="sum"><span>${pr.night ? T('Ночной пакет', 'Tungi paket') : T('Скидка за 3 часа и больше', '3 soat va ko‘p uchun chegirma')}</span><b>−${fm(pr.disc)}</b></div>` : ''}${pr.bonus ? `<div class="sum"><span>${T('Бонусы', 'Bonuslar')}</span><b>−${fm(pr.bonus)}</b></div>` : ''}<div class="sum tot"><span>${T('Итого', 'Jami')}</span><span>${fm(pr.total)} ${sumW()}</span></div></div>
   <div class="note">${T('Отменить бесплатно можно за 30 минут до начала, деньги вернутся на баланс. Чек придёт в чат.', 'Boshlanishidan 30 daqiqa oldin bepul bekor qilish mumkin, pul balansga qaytadi. Chek chatga keladi.')}</div>
  </div>`;
  const re = () => {
    const sc = v.scrollTop,
      hs = [...v.querySelectorAll('.chips')].map((x) => x.scrollLeft);
    vBook(p, v);
    v.querySelector('.pg').style.animation = 'none';
    v.scrollTop = sc;
    [...v.querySelectorAll('.chips')].forEach((x, i) => (x.scrollLeft = hs[i] || 0));
  };
  v.querySelectorAll('[data-d]').forEach(
    (b) =>
      (b.onclick = () => {
        a.day = +b.dataset.d;
        a.slot = null;
        TG.hap('sel');
        re();
      }),
  );
  v.querySelectorAll('[data-sl]').forEach(
    (b) =>
      (b.onclick = () => {
        a.slot = +b.dataset.sl;
        TG.hap('sel');
        re();
      }),
  );
  v.querySelectorAll('[data-h]').forEach(
    (b) =>
      (b.onclick = () => {
        a.hours = b.dataset.h === 'night' ? 'night' : +b.dataset.h;
        if (a.hours !== 'night' && a.slot === 0) a.slot = null;
        TG.hap('sel');
        re();
      }),
  );
  v.querySelectorAll('[data-m]').forEach(
    (b) =>
      (b.onclick = () => {
        a.method = b.dataset.m;
        TG.hap('sel');
        re();
      }),
  );
  $('#bBonus').onclick = () => {
    a.useBonus = !a.useBonus;
    TG.hap('sel');
    re();
  };
  $('#b3d').onclick = () => go('v3d', { club: c.id, zone: z, pc: a.pc });
  TG.main(T(`Оплатить ${fm(pr.total)} сум`, `${fm(pr.total)} so‘m to‘lash`), () => pay(p, pr), { shine: true });
}
function bookFrom(a) {
  const d = new Date();
  d.setDate(d.getDate() + a.day + (a.hours === 'night' ? 1 : 0));
  d.setHours(a.hours === 'night' ? 0 : a.slot, 0, 0, 0);
  if (a.day === 0 && a.hours !== 'night' && a.slot < new Date().getHours()) d.setDate(d.getDate() + 1);
  return +d;
}
async function pay(p, pr) {
  const a = p.args,
    c = clubBy(a.club);
  const done = (method) => {
    const b = {
      id: Math.random().toString(36).slice(2, 9),
      club: a.club,
      zone: a.zone,
      pc: a.pc,
      from: bookFrom(a),
      hours: pr.hours,
      total: pr.total,
      method,
      code: String(1000 + Math.floor(Math.random() * 8999)),
      status: 'active',
    };
    ST.bonus = ST.bonus - pr.bonus + Math.round((pr.total * 0.03) / 100) * 100;
    ST.bk.push(b);
    save();
    TG.hap('success');
    stack = [
      { name: 'home', args: {} },
      { name: 'ticket', args: { id: b.id, fresh: true } },
    ];
    render();
    setTimeout(
      () =>
        TG.requestWrite().then((ok) => {
          if (!ok) return;
          botSay({ key: 'bk', bk: b.id, snap: { ...b }, kb: [['ticket'], ['route']] });
          setTimeout(() => {
            if (ST.bk.find((x) => x.id === b.id && x.status === 'active')) botSay({ key: 'rem', snap: { ...b } });
          }, 7000);
        }),
      700,
    );
  };
  if (a.method === 'bal') {
    if (ST.bal < pr.total) {
      TG.hap('error');
      const id = await TG.popup(
        T('Не хватает баланса', 'Balans yetarli emas'),
        T(
          `На балансе ${fm(ST.bal)} сум, нужно ${fm(pr.total)}. Пополнить или оплатить картой?`,
          `Balansda ${fm(ST.bal)} so‘m, kerak ${fm(pr.total)}. To‘ldirasizmi yoki karta bilan to‘laysizmi?`,
        ),
        [
          { id: 'top', text: T('Пополнить', 'To‘ldirish') },
          { id: 'card', text: 'Click' },
        ],
      );
      if (id === 'top') go('topup', {});
      else if (id === 'card') {
        a.method = 'Click';
        render();
      }
      return;
    }
    const id = await TG.popup(
      T('Оплатить с баланса?', 'Balansdan to‘laysizmi?'),
      T(`${c.name}, ${a.pc}. Спишем ${fm(pr.total)} сум.`, `${c.name}, ${a.pc}. ${fm(pr.total)} so‘m yechiladi.`),
      [
        { id: 'no', text: T('Отмена', 'Bekor'), type: 'cancel' },
        { id: 'ok', text: T('Оплатить', 'To‘lash') },
      ],
    );
    if (id !== 'ok') return;
    TG.main(' ', null, { progress: true });
    ST.bal -= pr.total;
    setTimeout(() => done(T('баланс', 'balans')), 700);
    return;
  }
  invoice(
    {
      title: `${a.pc}, ${c.name}`,
      desc: `${ZN(a.zone)}, ${dayLabel(bookFrom(a))} ${hm(bookFrom(a))} · ${pr.hours} ${T('ч', 'soat')}`,
      amount: pr.total,
      method: a.method,
      img: zImg(c, a.zone),
    },
    () => done(a.method),
  );
}

/* Оплата. В настоящем Telegram бот создаёт счёт (createInvoiceLink, провайдер Click или Payme), а мини-приложение открывает его через tg.openInvoice(url, status=>...). Здесь показан тот же шаг в демо-режиме. */
function invoice(o, ok) {
  const P = {
      Click: 'Telegram Payments',
      Payme: 'Telegram Payments',
      Uzum: T('Оплата в приложении Uzum Bank', 'Uzum Bank ilovasida to‘lov'),
    }[o.method],
    [col, nm] = PAYC[o.method];
  const sh = $('#sheet');
  sh.innerHTML = `<div class="grab"></div>${ph(o.img || IMG.hall_ca, 'inv-h dk', `<div><b>${o.title}</b><span>${o.desc}</span></div>`)}
   <div class="prov"><div class="lg" style="background:${col}">${nm}</div><div style="flex:1"><b>${o.method === 'Uzum' ? 'Uzum Bank' : nm}</b><span>${P}</span></div></div>
   <div class="prov"><div class="lg" style="background:color-mix(in srgb,var(--hint) 45%,var(--bg))">${IC('card', 22)}</div><div style="flex:1"><b>Uzcard •••• 4417</b><span>${T('сохранённая карта', 'saqlangan karta')}</span></div></div>
   <div class="sum tot" style="padding:10px 4px 8px"><span>${T('Итого', 'Jami')}</span><span>${fm(o.amount)} ${sumW()}</span></div>
   <button class="pay-btn" id="payGo">${T('Оплатить', 'To‘lash')} ${fm(o.amount)} ${sumW()}</button>`;
  sh.classList.add('show');
  $('#sback').classList.add('show');
  TG.main(null);
  const close = () => {
    sh.classList.remove('show');
    $('#sback').classList.remove('show');
  };
  $('#sback').onclick = () => {
    close();
    render();
  };
  $('#payGo').onclick = () => {
    const b = $('#payGo');
    b.innerHTML = '<span class="spin"></span>';
    b.disabled = true;
    $('#sback').onclick = null;
    setTimeout(() => {
      sh.innerHTML = `<div class="grab"></div><div class="ok-anim"><div>${IC('check', 44, 2.6)}</div></div><div style="text-align:center;font-weight:700;font-size:21px;margin:12px 0 4px">${T('Оплачено', 'To‘landi')}</div><div style="text-align:center;color:var(--hint);padding-bottom:14px">${fm(o.amount)} ${sumW()}, ${nm}</div>`;
      TG.hap('success');
      setTimeout(() => {
        close();
        ok();
      }, 1100);
    }, 1300);
  };
}
function vTicket(p, v) {
  const b = ST.bk.find((x) => x.id === p.args.id);
  if (!b) {
    home();
    return;
  }
  const c = clubBy(b.club),
    act = b.status === 'active';
  v.innerHTML = `<div class="pg">
   <div class="tick">
    ${ph(zImg(c, b.zone), 'top dk', `<span class="st ${act ? '' : 'off'}">${IC(act ? 'check' : 'x', 15, 2.6)}${act ? T('Оплачено', 'To‘landi') : T('Отменена', 'Bekor qilingan')}</span><div class="in"><small>${c.name}, ${ZN(b.zone)}</small><h1>${b.pc}</h1></div>`)}
    <div class="kv"><div><span>${T('Когда', 'Qachon')}</span><b>${dayLabel(b.from)}, ${hm(b.from)}–${hm(b.from + b.hours * HOUR)}</b></div><div><span>${T('До начала', 'Boshlanishigacha')}</span><b data-cd="${b.from}">${act ? cdText(b.from - Date.now()) : '0'}</b></div><div><span>${T('Адрес', 'Manzil')}</span><b>${c.area[LANG]}</b></div><div><span>${T('Оплачено', 'To‘landi')}</span><b>${fm(b.total)}</b></div></div>
    <div class="cut"></div>
    <div class="qr">${qrSvg(+b.code)}<div><span>${T('Код входа на ПК', 'PK kirish kodi')}</span><div class="code">${b.code}</div><span>${T('Покажите QR администратору или введите код на ПК', 'QR ni administratorga ko‘rsating yoki kodni PK da kiriting')}</span></div></div>
   </div>
   <div class="acts"><button id="t3d">${IC('cube', 24)}${T('Место в 3D', 'Joy 3D da')}</button><button id="tRoute">${IC('route', 24)}${T('Маршрут', 'Yo‘nalish')}</button><button id="tShare">${IC('arrow', 24)}${T('Позвать', 'Chaqirish')}</button></div>
   ${act ? `<div class="sec"><button class="row red" id="tCancel">${IC('x', 24)}<span class="t"><b>${T('Отменить бронь', 'Bronni bekor qilish')}</b><span>${T('деньги вернутся на баланс', 'pul balansga qaytadi')}</span></span></button></div>` : ''}</div>`;
  $('#t3d').onclick = () => go('v3d', { club: b.club, zone: b.zone, pc: b.pc });
  $('#tRoute').onclick = () => TG.link('https://yandex.uz/maps/?text=' + encodeURIComponent(c.name + ' Ташкент'));
  $('#tShare').onclick = () =>
    TG.share(
      T(
        `Играю в ${c.name}, ${b.pc}, ${dayLabel(b.from).toLowerCase()} в ${hm(b.from)}. Бронируй место рядом через этого бота`,
        `${c.name}da o‘ynayman, ${b.pc}, ${hm(b.from)}. Yonimdagi joyni shu bot orqali bron qil`,
      ),
    );
  const cn = $('#tCancel');
  if (cn)
    cn.onclick = async () => {
      const id = await TG.popup(
        T('Отменить бронь?', 'Bron bekor qilinsinmi?'),
        T(
          `${b.pc}, ${hm(b.from)}. ${fm(b.total)} сум вернутся на баланс.`,
          `${b.pc}, ${hm(b.from)}. ${fm(b.total)} so‘m balansga qaytadi.`,
        ),
        [
          { id: 'no', text: T('Нет', 'Yo‘q'), type: 'cancel' },
          { id: 'yes', text: T('Отменить бронь', 'Bekor qilish'), type: 'destructive' },
        ],
      );
      if (id !== 'yes') return;
      b.status = 'cancel';
      ST.bal += b.total;
      save();
      TG.hap('warning');
      botSay({ key: 'cancel', snap: { ...b } });
      p.args.fresh = false;
      render();
    };
  TG.main(T('На главную', 'Bosh sahifa'), home);
}
function vTopup(p, v) {
  const a = p.args;
  a.amount = a.amount || 50000;
  a.method = a.method || 'Click';
  const M = [
    ['Click', T('счёт в Telegram', 'Telegramdagi hisob')],
    ['Payme', T('счёт в Telegram', 'Telegramdagi hisob')],
    ['Uzum', T('в приложении Uzum', 'Uzum ilovasida')],
  ];
  v.innerHTML = `<div class="pg"><h2>${T('Пополнить баланс', 'Balansni to‘ldirish')}</h2><div class="note" style="font-size:15px;margin-top:-8px">${T('Сейчас', 'Hozir')} ${fm(ST.bal)} ${sumW()}</div>
   <div class="amts">${[20000, 50000, 100000, 200000].map((n) => `<button class="amt ${a.amount === n ? 'on' : ''}" data-a="${n}">${fm(n)}<span>${n >= 100000 ? '+' + fm(n * 0.05) + ' ' + T('бонусов', 'bonus') : sumW()}</span></button>`).join('')}</div>
   <div class="sec-h">${T('Способ оплаты', 'To‘lov usuli')}</div>
   <div class="sec">${M.map(([k, s]) => `<button class="row ${a.method === k ? 'on' : ''}" data-m="${k}"><span class="lg" style="background:${PAYC[k][0]}">${PAYC[k][1]}</span><span class="t"><b>${k === 'Uzum' ? 'Uzum Bank' : k}</b><span>${s}</span></span><span class="radio">${IC('check', 16, 2.6)}</span></button>`).join('')}</div>
   <div class="note">${T('Баланс работает во всех клубах. От 100 000 сум дарим 5% бонусами.', 'Balans barcha klublarda ishlaydi. 100 000 so‘mdan 5% bonus.')}</div></div>`;
  const re = () => {
    vTopup(p, v);
    v.querySelector('.pg').style.animation = 'none';
  };
  v.querySelectorAll('[data-a]').forEach(
    (b) =>
      (b.onclick = () => {
        a.amount = +b.dataset.a;
        TG.hap('sel');
        re();
      }),
  );
  v.querySelectorAll('[data-m]').forEach(
    (b) =>
      (b.onclick = () => {
        a.method = b.dataset.m;
        TG.hap('sel');
        re();
      }),
  );
  TG.main(
    T(`Пополнить на ${fm(a.amount)} сум`, `${fm(a.amount)} so‘mga to‘ldirish`),
    () =>
      invoice(
        {
          title: T('Пополнение баланса', 'Balansni to‘ldirish'),
          desc: T('Работает во всех клубах', 'Barcha klublarda ishlaydi'),
          amount: a.amount,
          method: a.method,
        },
        () => {
          ST.bal += a.amount;
          if (a.amount >= 100000) ST.bonus += a.amount * 0.05;
          save();
          TG.hap('success');
          botSay({ key: 'top', amount: a.amount, method: a.method, bal: ST.bal, kb: [['top']] });
          home();
          toastIn(T(`Баланс пополнен на ${fm(a.amount)} сум`, `Balans ${fm(a.amount)} so‘mga to‘ldirildi`));
        },
      ),
    { shine: true },
  );
}
function toastIn(text) {
  if (IN_TG) {
    tg.showAlert ? tg.showAlert(text) : 0;
    return;
  }
  toast(text);
}
