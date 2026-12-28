/* ================= СТРАНИЦЫ ================= */
function activeBk() {
  return BK.filter((b) => b.status === 'active').sort((a, b) => a.from - b.from)[0];
}
function cdText(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / HOUR),
    m = Math.floor((ms % HOUR) / 60000),
    s = Math.floor((ms % 60000) / 1000);
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
const logoOv = (c) => (c.logo && window.GZ_LOGO ? '' : '');
const freeP = (c) => `<span class="pill"><span class="pulse"></span>${c.free} ${t('free')}</span>`;
const rateP = (c) => `<span class="pill">${IC('starF', 15)}${String(c.rating).replace('.', ',')}</span>`;
function clubCard(c) {
  return ph(
    cImg(c),
    'club-card',
    `<div class="top">${freeP(c)}${rateP(c)}</div><div class="info"><b>${c.name}</b><div class="meta">${c.area[LANG]} · ${c.dist} ${t('kmL')}</div><div class="btm"><span class="price">${t('from')} <b>${fm(minP(c))}</b> ${LANG === 'ru' ? 'сум/ч' : 'so‘mdan'}</span><span class="go3">${IC('cube', 18)}3D</span></div></div>`,
    'button',
    `data-club="${c.id}"`,
  );
}
function pHome(p) {
  const ab = activeBk();
  p.el.innerHTML = `<div class="hdr"><div class="ava">${U.name[0]}</div><div class="hello grow"><small>${t('hello')}</small><b>${U.name}</b></div><button class="icon-btn" id="bell" aria-label="${t('notif')}">${IC('bell')}<span class="dotn"></span></button></div>
  <div class="bal"><div class="bgp"></div><div class="l">${t('balance')}</div><div class="v"><span id="balV">${fm(U.balance)}</span> <small>${t('sum')}</small></div><div class="row"><span class="bonus">${IC('starF', 17)}${fm(U.bonus)} ${t('bonus')}</span><button class="topup" id="topBtn">${IC('plus', 19, 2.2)}${t('topup')}</button></div></div>
  ${ab ? `<button class="active-bk" id="abk"><div class="ic">${ab.pc}</div><div><b>${t('yourBk')}</b><span>${clubBy(ab.club).name}, ${hm(new Date(ab.from))}</span></div><div class="cd" data-cd="${ab.from}">${cdText(ab.from - Date.now())}</div></button>` : ''}
  ${ordCards()}<div class="sec"><h3>${t('near')}</h3><button id="allClubs">${t('all')}</button></div>
  <div class="hscroll">${CLUBS.map(clubCard).join('')}</div>
  <div class="quick"><button class="qa" data-q="book"><i>${IC('pad', 26)}</i>${t('qBook')}</button><button class="qa" data-q="bar"><i>${IC('bar', 26)}</i>${t('qBar')}</button><button class="qa" data-q="bonus"><i>${IC('star', 26)}</i>${t('qBonus')}</button><button class="qa" data-q="friend"><i>${IC('gift', 26)}</i>${t('qFriend')}</button></div>
  ${ph(IMG.vip, 'promo', `<div class="tx">${IC('moon', 26)}<b>${t('promoT')}</b><span>${t('promoS')}</span></div>`, 'button', 'id="promo"')}`;
  const q = (s) => p.el.querySelector(s);
  q('#topBtn').onclick = topupSheet;
  q('#bell').onclick = () => {
    q('.dotn')?.remove();
    toast(
      LANG === 'ru'
        ? 'Cyber Arena: скидка 20% на Bootcamp в эти выходные'
        : 'Cyber Arena: dam olishda Bootcamp uchun 20% chegirma',
      'bell',
    );
  };
  q('#allClubs').onclick = () => setTab('clubs');
  q('#promo').onclick = () => push('club', { id: 'ca', zone: 'vip' });
  if (q('#abk')) q('#abk').onclick = () => push('ticket', { id: ab.id });
  bindOrd(p.el);
  p.el.querySelectorAll('[data-club]').forEach((b) => (b.onclick = () => push('club', { id: b.dataset.club })));
  p.el.querySelectorAll('[data-q]').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.q;
        if (k === 'book') push('club', { id: 'ca' });
        if (k === 'bar') setTab('bar');
        if (k === 'bonus') toast(t('bonusT'), 'star');
        if (k === 'friend') {
          try {
            navigator.clipboard.writeText('https://t.me/your_bot?start=ref_JASUR10').catch(() => {});
          } catch (e) {}
          toast(t('copied'), 'gift');
        }
      }),
  );
}
const clubBy = (id) => CLUBS.find((c) => c.id === id);
let CF = 'near',
  CQ = '',
  CMAP = false;
function pClubs(p) {
  let list = CLUBS.filter(
    (c) =>
      !CQ ||
      c.name.toLowerCase().includes(CQ) ||
      c.area.ru.toLowerCase().includes(CQ) ||
      c.area.uz.toLowerCase().includes(CQ),
  );
  if (CF === 'free') list = [...list].sort((a, b) => b.free - a.free);
  if (CF === 'vip') list = list.filter((c) => c.zones.vip);
  if (CF === 'boot') list = list.filter((c) => c.zones.boot);
  const pos = { gz: [27, 30], ca: [33, 63], nx: [72, 33], px: [74, 84] };
  p.el.innerHTML = `<div class="hdr"><h2 class="grow">${t('clubs')}</h2><button class="icon-btn" id="mapT" aria-label="${CMAP ? t('list') : t('mapV')}">${IC(CMAP ? 'list' : 'map')}</button></div>
  <div class="search">${IC('search')}<input id="cq" placeholder="${t('search')}" value="${escH(CQ)}"></div>
  <div class="chips">${[
    ['near', t('fNear')],
    ['free', t('fFree')],
    ['vip', t('fVip')],
    ['boot', t('fBoot')],
  ]
    .map(([k, l]) => `<button class="chip ${CF === k ? 'active' : ''}" data-f="${k}">${l}</button>`)
    .join('')}</div>
  ${
    CMAP
      ? `<div class="map"><svg viewBox="0 0 350 430" preserveAspectRatio="xMidYMid slice"><rect width="350" height="430" fill="#0D1413"/><g fill="#121C1A"><rect x="14" y="20" width="60" height="70" rx="6"/><rect x="180" y="26" width="70" height="60" rx="6"/><rect x="26" y="170" width="54" height="80" rx="6"/><rect x="168" y="180" width="70" height="84" rx="6"/><rect x="278" y="200" width="60" height="70" rx="6"/><rect x="150" y="330" width="80" height="70" rx="6"/><rect x="20" y="330" width="70" height="80" rx="6"/></g><path d="M262 300c26-14 60-4 74 24v60c-30 20-74 12-86-20-8-22-6-50 12-64z" fill="#10251C"/><path d="M-10 128Q120 104 360 152" stroke="#1D2B28" stroke-width="18" fill="none"/><path d="M106-10 134 440M268-10Q236 200 286 440" stroke="#1D2B28" stroke-width="13" fill="none"/><path d="M-10 300 360 282" stroke="#1D2B28" stroke-width="13"/><path d="M-10 232Q170 246 360 60" stroke="#173a33" stroke-width="8" fill="none"/></svg>
  <div class="me" style="left:47%;top:52%"></div>${list.map((c) => `<button class="pin" data-club="${c.id}" style="left:${pos[c.id][0]}%;top:${pos[c.id][1]}%"><span><img src="${cImg(c)}" alt="">${c.name.split(' ')[0]}<em>${c.free}</em></span><i></i></button>`).join('')}</div>`
      : list
          .map((c) =>
            ph(
              cImg(c),
              'list-club',
              `<div class="top">${freeP(c)}${rateP(c)}</div><div class="info"><div><b>${c.name}</b><div class="meta">${c.area[LANG]} · ${c.dist} ${t('kmL')}</div></div><div class="pr">${t('from')} <b>${fm(minP(c))}</b></div></div>`,
              'button',
              `data-club="${c.id}"`,
            ),
          )
          .join('')
  }
  ${list.length ? '' : `<div class="empty"><div class="nf">${IC('search', 40)}</div><b>${LANG === 'ru' ? 'Ничего не нашли' : 'Hech narsa topilmadi'}</b></div>`}`;
  const q = p.el.querySelector('#cq');
  q.oninput = (e) => {
    CQ = e.target.value.toLowerCase();
    const pos = e.target.selectionStart;
    pClubs(p);
    const n = p.el.querySelector('#cq');
    n.focus();
    n.setSelectionRange(pos, pos);
  };
  p.el.querySelector('#mapT').onclick = () => {
    CMAP = !CMAP;
    pClubs(p);
  };
  p.el.querySelectorAll('[data-f]').forEach(
    (b) =>
      (b.onclick = () => {
        CF = b.dataset.f;
        pClubs(p);
      }),
  );
  p.el
    .querySelectorAll('[data-club]')
    .forEach(
      (b) =>
        (b.onclick = () => push('club', { id: b.dataset.club, zone: CF === 'vip' || CF === 'boot' ? CF : undefined })),
    );
}
function pClub(p) {
  const c = clubBy(p.args.id);
  p.args.zone = p.args.zone || Object.keys(c.zones)[0];
  const z = p.args.zone,
    seats = SEATS[c.id][z],
    zc = ZC[z],
    room = roomOf(c, z),
    sp = (c.spec && c.spec[z]) || ZSPEC[z],
    zk = Object.keys(c.zones);
  p.el.innerHTML =
    ph(
      zImg(c, z),
      'hero',
      `<div class="top"><button class="back" data-back aria-label="${t('back')}">${IC('back', 24)}</button><button class="back ${U.fav?.includes(c.id) ? 'on' : ''}" id="fav" aria-label="♥">${IC('heart')}</button></div><div class="t"><h1>${c.name}</h1><div class="meta">${IC('starF', 16)}<b style="color:var(--text)">${String(c.rating).replace('.', ',')}</b> ${c.rev} ${t('rating')} · ${c.area[LANG]} · 24/7</div></div>`,
    ) +
    `
  <div class="feat">${c.feat.map((f) => `<span>${IC(f[0], 20)}${f[LANG === 'ru' ? 1 : 2]}</span>`).join('')}</div>
  <div class="zones" style="--n:${zk.length}">${zk.map((k) => ph(zImg(c, k), 'zone ' + (z === k ? 'active' : ''), `<div class="z"><b>${zN(k)}</b><span>${fm(c.zones[k].price)}${t('perHour')}</span><span>${SEATS[c.id][k].filter((s) => !s.busy).length} ${t('free')}</span></div>`, 'button', `style="--zc:${ZC[k]}" data-z="${k}"`)).join('')}</div>
  <div class="hall" style="--zc:${zc}"><div class="hh"><div><b>${t('plan')}</b><span>${sp.gpu}, ${sp.mon}</span></div><button class="go3" id="hall3d">${IC('cube', 18)}${t('in3d')}</button></div>${floorPlan(room, seats, { sel: p.args.sel, bar: t('barL'), wall: t('lWall'), lounge: t('lounge') })}
  <div class="legend"><span><i style="background:color-mix(in srgb,${zc} 26%,#101514);box-shadow:inset 0 0 0 1.5px ${zc}"></i>${t('lFree')}</span><span><i style="background:#27322f"></i>${t('lBusy')}</span><span><i style="background:#fff"></i>${t('lSel')}</span></div></div><div style="height:14px"></div>`;
  const sb = document.getElementById('selbar');
  sb.innerHTML = p.args.sel
    ? `<div><div class="pc">${p.args.sel}</div><span>${fm(c.zones[z].price)} ${t('sum')}${t('perHour')}</span></div><button class="go" id="go3d">${IC('cube', 20)}${t('seat3d')}</button>`
    : '';
  sb.classList.toggle('show', !!p.args.sel && topPage() === p);
  p.el.querySelector('[data-back]').onclick = pop;
  p.el.querySelector('#fav').onclick = (e) => {
    U.fav = U.fav || [];
    const on = !U.fav.includes(c.id);
    U.fav = on ? [...U.fav, c.id] : U.fav.filter((x) => x !== c.id);
    saveU();
    e.currentTarget.classList.toggle('on', on);
    toast(
      on
        ? LANG === 'ru'
          ? 'Клуб в избранном'
          : 'Klub sevimlilarda'
        : LANG === 'ru'
          ? 'Убрали из избранного'
          : 'Sevimlilardan olindi',
      'heart',
    );
  };
  p.el.querySelector('#hall3d').onclick = () => push('pc', { club: c.id, zone: z, pc: p.args.sel || null });
  p.el.querySelectorAll('[data-z]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.z === z) return;
        p.args.zone = b.dataset.z;
        p.args.sel = null;
        renderPage(p, true);
      }),
  );
  p.el.querySelectorAll('[data-seat]').forEach(
    (b) =>
      (b.onclick = () => {
        const s = seats.find((x) => x.id === b.dataset.seat);
        if (s.mine) {
          const bk = BK.find((x) => x.pc === s.id && x.club === c.id && x.status === 'active');
          if (bk) push('ticket', { id: bk.id });
          return;
        }
        p.args.sel = s.id;
        renderPage(p, true);
        buzz(10);
      }),
  );
  const g = sb.querySelector('#go3d');
  if (g) g.onclick = () => push('pc', { club: c.id, zone: z, pc: p.args.sel });
}
/* ----- PC + 3D ----- */
function pPc(p) {
  const c = clubBy(p.args.club),
    z = p.args.zone;
  const seats = SEATS[c.id][z];
  const noPick = !p.args.pc;
  if (noPick) p.args.pc = null;
  p.args.day = p.args.day ?? 0;
  p.args.hours = p.args.hours ?? 2;
  p.args.useBonus = p.args.useBonus ?? false;
  if (p.args.slot == null) p.args.slot = new Date().getHours() + 1;
  p.el.style.paddingBottom = '0';
  p.el.innerHTML = `<div class="view3d" id="v3"><button class="back v3-back" data-back aria-label="${t('back')}">${IC('back', 24)}</button><button class="back v3-full" id="v3full" aria-label="Fullscreen">${IC('full', 20)}</button></div><div class="sheet-body" id="pcBody"></div>`;
  p.el.querySelector('[data-back]').onclick = pop;
  const box = p.el.querySelector('#v3');
  renderPcStatic(p);
  p.el.querySelector('#v3full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen)
      box.requestFullscreen().catch(() => {
        box.classList.toggle('tall');
      });
    else {
      box.style.height = box.style.height ? '' : '100%';
    }
  };
  const own = BK.find((b) => b.club === c.id && b.pc === p.args.pc && b.status === 'active');
  setTimeout(() => {
    if (!window.Maydon3D || !Maydon3D.supported()) {
      box.insertAdjacentHTML('beforeend', `<div class="v3-fallback">${t('nov3d')}</div>`);
      return;
    }
    try {
      const sp = (c.spec && c.spec[z]) || ZSPEC[z];
      S3 = Maydon3D.mount(box, {
        club: c.name,
        zone: z,
        room: c.room && c.room[z],
        logo: c.logo ? window.GZ_LOGO : null,
        accent: roomOf(c, z) === 'hall' ? c.acc : null,
        pc: p.args.pc,
        noSeat: noPick,
        mode: noPick ? 'hall' : 'pov',
        lang: LANG,
        top: 54,
        bottom: 44,
        seats: seats.map((s) => ({ id: s.id, busy: s.busy && !s.mine, mine: s.mine })),
        specs: {
          tower: `GeForce ${sp.gpu.replace('GeForce ', '')}, 32 ГБ`,
          monitor: `${LANG === 'ru' ? '27″,' : '27″,'} ${sp.mon}`,
        },
        greeting: 'Salom, ' + U.name + '!',
        line: LANG === 'ru' ? 'Ваше место готово. Приятной игры' : 'Joyingiz tayyor. Yaxshi o‘yin!',
        onSeat: (id) => {
          p.args.pc = id;
          const pr = stack[stack.length - 2];
          if (pr && pr.name === 'club') {
            pr.args.sel = id;
            pr.args.zone = z;
          }
          renderPcStatic(p);
          buzz(10);
        },
      });
    } catch (e) {
      console.error(e);
      box.insertAdjacentHTML('beforeend', `<div class="v3-fallback">${t('nov3d')}</div>`);
    }
  }, 440);
  void own;
}
function priceCalc(p) {
  const c = clubBy(p.args.club),
    z = p.args.zone;
  const night = p.args.hours === 'night';
  const hours = night ? 8 : p.args.hours;
  const base = c.zones[z].price * hours;
  let disc = 0;
  if (night) disc = base - { std: 45000, vip: 70000, boot: 110000 }[z];
  else if (hours >= 3) disc = Math.round((base * 0.1) / 1000) * 1000;
  const after = base - disc;
  const bonus = p.args.useBonus ? Math.min(U.bonus, Math.floor((after * 0.2) / 1000) * 1000) : 0;
  return { hours, base, disc, bonus, total: after - bonus, night };
}
function renderPcStatic(p) {
  const c = clubBy(p.args.club),
    z = p.args.zone,
    sp = (c.spec && c.spec[z]) || ZSPEC[z];
  const body = p.el.querySelector('#pcBody');
  if (!body) return;
  const free = SEATS[c.id][z].filter((s) => !s.busy).length;
  if (!p.args.pc) {
    body.innerHTML = `<div class="pc-title"><div><h1>${zN(z)}</h1><div class="s">${c.name}, ${free} ${t('free')}</div></div><div class="p">${fm(c.zones[z].price)}<small>${t('sum')}${t('perHour')}</small></div></div>${specRow(sp)}<div style="padding:0 20px 30px"><div style="color:var(--soft);margin-bottom:14px">${LANG === 'ru' ? 'Выберите свободное место в 3D-зале или на схеме.' : '3D zalda yoki sxemada bo‘sh joyni tanlang.'}</div><button class="cta ghost" id="toPlan">${t('plan')}</button></div>`;
    body.querySelector('#toPlan').onclick = pop;
    return;
  }
  const now = new Date();
  const days = [0, 1, 2].map((i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      i,
      l:
        i === 0
          ? t('today')
          : i === 1
            ? t('tomorrow')
            : d.toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'uz-UZ', { weekday: 'short', day: 'numeric' }),
    };
  });
  const startH = p.args.day === 0 ? now.getHours() + 1 : 10;
  const r = rnd(p.args.pc.length * 31 + p.args.day * 7 + p.args.pc.charCodeAt(p.args.pc.length - 1));
  const slots = Array.from({ length: 12 }, (_, i) => {
    const h = (startH + i) % 24;
    return { h, busy: r() < 0.22 };
  });
  if (!slots.find((s) => s.h === p.args.slot && !s.busy)) {
    const f = slots.find((s) => !s.busy);
    p.args.slot = f ? f.h : startH;
  }
  const pr = priceCalc(p),
    mine = BK.find((b) => b.club === c.id && b.pc === p.args.pc && b.status === 'active');
  const sl = [...body.querySelectorAll('.slots,.pk,.specs,.chips')].map((x) => x.scrollLeft);
  body.innerHTML = `<div class="pc-title"><div><h1>${p.args.pc}</h1><div class="s">${c.name}, ${zN(z)}</div></div><div class="p">${fm(c.zones[z].price)}<small>${t('sum')}${t('perHour')}</small></div></div>${specRow(sp)}
  ${
    mine
      ? `<div class="footer-cta"><button class="cta" id="toTk">${IC('bookings')}${t('openTicket')}</button></div>`
      : `<div class="lbl2">${t('when')}</div>
  <div class="chips">${days.map((d) => `<button class="chip ${p.args.day === d.i ? 'active' : ''}" data-day="${d.i}">${d.l}</button>`).join('')}</div>
  <div class="lbl2">${t('time')}<span>${slots.filter((s) => !s.busy).length} / 12 ${t('freeSlots')}</span></div>
  <div class="slots">${slots.map((s) => `<button class="slot ${p.args.slot === s.h && !s.busy ? 'active' : ''}" data-slot="${s.h}" ${s.busy ? 'disabled' : ''}>${pad(s.h)}:00<small>${s.busy ? t('busySlot') : fm(c.zones[z].price)}</small></button>`).join('')}</div>
  <div class="lbl2">${t('duration')}</div>
  <div class="dur"><div class="stepper"><button id="hm" aria-label="−">${IC('minus', 20, 2.2)}</button><b>${pr.night ? IC('moon', 20) : pr.hours + ' ' + t('hours')}</b><button id="hp" aria-label="+">${IC('plus', 20, 2.2)}</button></div><div class="pk">${['night', 3, 5].map((h) => `<button class="chip ${p.args.hours === h ? 'active' : ''}" data-h="${h}">${h === 'night' ? IC('moon', 18) + t('night') : h + ' ' + t('hours')}</button>`).join('')}</div></div>
  <div class="summary"><div class="r"><span>${pr.hours} ${t('hours')} × ${fm(c.zones[z].price)}</span><b>${fm(pr.base)}</b></div>${pr.disc ? `<div class="r"><span>${t('discount')}</span><b style="color:var(--accT)">−${fm(pr.disc)}</b></div>` : ''}<div class="r"><span class="k">${IC('starF', 18)}${t('useBonus')} (${fm(U.bonus)})</span><button class="toggle ${p.args.useBonus ? 'on' : ''}" id="bonusT" aria-label="${t('useBonus')}"></button></div><div class="r"><span>${t('total')}</span><span id="totalV">${fm(pr.total)} ${t('sum')}</span></div></div>
  <div class="footer-cta"><button class="cta" id="bookBtn">${t('book')} · ${fm(pr.total)} ${t('sum')}</button></div>`
  }`;
  [...body.querySelectorAll('.slots,.pk,.specs,.chips')].forEach((x, i) => {
    x.scrollLeft = sl[i] || 0;
  });
  if (mine) {
    body.querySelector('#toTk').onclick = () => {
      const pv = stack[stack.length - 2];
      if (pv && pv.name === 'ticket') pop();
      else push('ticket', { id: mine.id });
    };
    return;
  }
  const re = () => renderPcStatic(p);
  body.querySelectorAll('[data-day]').forEach(
    (b) =>
      (b.onclick = () => {
        p.args.day = +b.dataset.day;
        p.args.slot = null;
        if (p.args.day > 0) p.args.slot = 10;
        re();
      }),
  );
  body.querySelectorAll('[data-slot]').forEach(
    (b) =>
      (b.onclick = () => {
        p.args.slot = +b.dataset.slot;
        re();
      }),
  );
  body.querySelectorAll('[data-h]').forEach(
    (b) =>
      (b.onclick = () => {
        p.args.hours = b.dataset.h === 'night' ? 'night' : +b.dataset.h;
        re();
      }),
  );
  body.querySelector('#hm').onclick = () => {
    if (p.args.hours === 'night') p.args.hours = 5;
    else p.args.hours = Math.max(1, p.args.hours - 1);
    re();
  };
  body.querySelector('#hp').onclick = () => {
    if (p.args.hours === 'night') return;
    p.args.hours = p.args.hours >= 8 ? 'night' : p.args.hours + 1;
    re();
  };
  body.querySelector('#bonusT').onclick = () => {
    p.args.useBonus = !p.args.useBonus;
    re();
  };
  body.querySelector('#bookBtn').onclick = () => paySheet(p);
}
const specRow = (sp) =>
  `<div class="specs"><div class="spec">${IC('gpu', 26)}<div><b>${sp.gpu}</b>${t('specGpu')}</div></div><div class="spec">${IC('monitor', 26)}<div><b>${sp.mon}</b>${t('specMon')}</div></div><div class="spec">${IC('chair', 26)}<div><b>${sp.chair}</b>${t('specChair')}</div></div><div class="spec">${IC('headset', 26)}<div><b>${sp.head}</b>${t('specHead')}</div></div></div>`;
/* ----- оплата ----- */
const PAYS = [
  {
    k: 'bal',
    n: () => t('payBal'),
    s: () => fm(U.balance) + ' ' + t('sum'),
    bg: '#2FD07C',
    fg: '#04140C',
    lg: IC('wallet', 24),
  },
  { k: 'click', n: () => 'Click', s: () => 'Click Up', bg: '#0090F0', fg: '#fff', lg: 'Click' },
  { k: 'payme', n: () => 'Payme', s: () => 'Payme', bg: '#3CCBCB', fg: '#062020', lg: 'Payme' },
  { k: 'uzum', n: () => 'Uzum Bank', s: () => 'Uzum', bg: '#7A2DF5', fg: '#fff', lg: 'Uzum' },
  { k: 'card', n: () => t('card'), s: () => '8600 •••• 4417', bg: '#2B3633', fg: '#F4F7F5', lg: IC('card', 24) },
];
const payBtn = (m, on, dis, s) =>
  `<button class="pay ${on ? 'active' : ''}" data-pay="${m.k}" ${dis ? 'disabled' : ''}><span class="lg" style="background:${m.bg};color:${m.fg}">${m.lg}</span><div><b>${m.n()}</b><span>${s || m.s()}</span></div><span class="rd">${IC('check', 16, 3)}</span></button>`;
function paySheet(p) {
  const pr = priceCalc(p);
  const c = clubBy(p.args.club);
  let sel = U.balance >= pr.total ? 'bal' : 'payme';
  const draw = () => {
    openSheet(`<h2>${t('payTitle')}</h2><div class="sub">${c.name}, ${p.args.pc}, ${p.args.day === 0 ? t('today').toLowerCase() : p.args.day === 1 ? t('tomorrow').toLowerCase() : ''} ${pad(p.args.slot)}:00, ${pr.night ? t('night').toLowerCase() : pr.hours + ' ' + t('hours')}</div>
   ${PAYS.map((m) => {
     const dis = m.k === 'bal' && U.balance < pr.total;
     return payBtn(m, sel === m.k, dis, dis ? t('lowBal') + ' · ' + m.s() : '');
   }).join('')}
   <div style="height:8px"></div><button class="cta" id="payGo">${t('pay')} ${fm(pr.total)} ${t('sum')}</button><div class="secure">${IC('lock', 16)}${t('paySub')}</div>`);
    sheet.querySelectorAll('[data-pay]').forEach(
      (b) =>
        (b.onclick = () => {
          sel = b.dataset.pay;
          draw();
        }),
    );
    sheet.querySelector('#payGo').onclick = () => process(p, pr, sel);
  };
  draw();
}
function process(p, pr, method) {
  const m = PAYS.find((x) => x.k === method);
  wait(t('confirming'), `${m.n()} ${method === 'bal' ? '' : t('inApp')}`);
  setTimeout(() => {
    if (method === 'bal') U.balance -= pr.total;
    U.bonus -= pr.bonus;
    U.bonus += Math.round(pr.total * 0.03);
    const d = new Date();
    d.setDate(d.getDate() + p.args.day + (p.args.day === 0 && p.args.slot <= d.getHours() ? 1 : 0));
    d.setHours(p.args.slot, 0, 0, 0);
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      club: p.args.club,
      zone: p.args.zone,
      pc: p.args.pc,
      from: +d,
      hours: pr.hours,
      night: pr.night,
      paid: pr.total,
      method: m.n(),
      code: String(1000 + Math.floor(Math.random() * 8999)),
      status: 'active',
    };
    BK.push(b);
    U.hist.unshift({
      t: `${LANG === 'ru' ? 'Бронь' : 'Bron'} · ${clubBy(b.club).name} ${b.pc}`,
      a: -pr.total,
      d: histD(),
    });
    saveU();
    const s = SEATS[b.club][b.zone].find((x) => x.id === b.pc);
    if (s) {
      s.mine = true;
      s.busy = true;
    }
    done(t('paid'), t('paidSub'), 'openT', t('openTicket'));
    confetti();
    buzz([20, 40, 20]);
    sheet.querySelector('#openT').onclick = () => {
      closeSheet();
      if (document.fullscreenElement) document.exitFullscreen();
      if (S3) {
        S3.dispose();
        S3 = null;
      }
      stack.forEach((x) => x.el.remove());
      TAB = 'bookings';
      stack = [];
      const root = { name: 'bookings', el: el('') };
      pagesEl.appendChild(root.el);
      stack.push(root);
      renderPage(root);
      push('ticket', { id: b.id });
    };
  }, 1700);
}
/* ----- билет ----- */
function qr(seed) {
  const r = rnd(seed);
  let s = '';
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      let on;
      if (f) {
        const lx = x > 13 ? x - 14 : x,
          ly = y > 13 ? y - 14 : y;
        on = lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
      } else on = r() > 0.5;
      s += `<i style="opacity:${on ? 1 : 0}"></i>`;
    }
  return s;
}
function pTicket(p) {
  const b = BK.find((x) => x.id === p.args.id);
  if (!b) {
    pop();
    return;
  }
  const c = clubBy(b.club);
  const d = new Date(b.from);
  const st = b.status;
  p.el.innerHTML = `<div class="hdr"><button class="back" data-back aria-label="${t('back')}">${IC('back', 24)}</button><h2 class="grow" style="font-size:20px;text-align:center">${t('ticket')}</h2><div style="width:44px"></div></div>
  <div class="ticket">${ph(zImg(c, b.zone), 'tt', `<div class="in"><small>${c.name}, ${zN(b.zone)}</small><h2>${b.pc}</h2></div>`)}
   <div class="tgrid"><div><small>${t('date')}</small><b>${dt2(d)}</b></div><div><small>${t('start')}</small><b>${hm(d)}</b></div><div><small>${t('length')}</small><b>${b.night ? t('night') : b.hours + ' ' + t('hours')}</b></div><div><small>${t('paidL')}</small><b>${fm(b.paid)}</b></div></div>
   <div class="perf"></div><div class="qrbox"><div class="qr">${qr(+b.code)}</div><div><small>${t('loginCode')}</small><div class="code">${b.code}</div><div class="h">${t('showQr')}</div></div></div></div>
  ${
    st === 'active'
      ? `<div class="count"><span>${t('until')}</span><b data-cd="${b.from}">${cdText(b.from - Date.now())}</b></div>
  <div class="btns one"><button class="cta" id="see3d">${IC('cube')}${t('look3d')}</button></div>
  <div class="btns"><button class="cta ghost" id="route">${IC('route')}${t('route')}</button><button class="cta ghost" id="ext">${IC('clock')}${t('extend')}</button></div>
  <div class="btns one"><button class="cta ghost" id="toBar">${IC('bar')}${t('b_fromTicket')} ${b.pc}</button><button class="cta danger" id="cancel">${t('cancel')}</button></div>`
      : `<div class="count"><span>${t('paidWith')}</span><b style="font-size:17px">${st === 'cancel' ? t('cancelledS') : b.method}</b></div>`
  }<div style="height:10px"></div>`;
  p.el.style.paddingBottom = '20px';
  p.el.querySelector('[data-back]').onclick = pop;
  if (st !== 'active') return;
  p.el.querySelector('#route').onclick = () => toast(t('routeT'), 'route');
  p.el.querySelector('#see3d').onclick = () => push('pc', { club: b.club, zone: b.zone, pc: b.pc });
  p.el.querySelector('#toBar').onclick = () => barFor(b.club, b.pc);
  p.el.querySelector('#ext').onclick = () => {
    const add = clubBy(b.club).zones[b.zone].price;
    if (U.balance < add) {
      topupSheet();
      return;
    }
    U.balance -= add;
    b.hours += 1;
    b.paid += add;
    U.hist.unshift({ t: `${t('extend')} · ${b.pc}`, a: -add, d: histD() });
    saveU();
    renderPage(p, true);
    toast(`${t('extended')}, −${fm(add)} ${t('sum')}`, 'clock');
  };
  p.el.querySelector('#cancel').onclick = () => {
    openSheet(
      `<h2>${t('cancelQ')}</h2><div class="sub">${t('cancelS')} +${fm(b.paid)} ${t('sum')}</div><div class="btns" style="padding:0"><button class="cta ghost" id="keepB">${t('keep')}</button><button class="cta danger" id="yesC">${t('yesCancel')}</button></div>`,
    );
    sheet.querySelector('#keepB').onclick = closeSheet;
    sheet.querySelector('#yesC').onclick = () => {
      b.status = 'cancel';
      U.balance += b.paid;
      U.hist.unshift({ t: `${t('cancelledS')} · ${b.pc}`, a: b.paid, d: histD() });
      const s = SEATS[b.club][b.zone].find((x) => x.id === b.pc);
      if (s) {
        s.mine = false;
        s.busy = false;
      }
      saveU();
      closeSheet();
      toast(t('cancelled'), 'undo');
      rerender();
    };
  };
}
function pBookings(p) {
  const act = BK.filter((b) => b.status === 'active'),
    past = BK.filter((b) => b.status !== 'active').concat([
      {
        id: 'x1',
        club: 'ca',
        zone: 'vip',
        pc: 'VIP-03',
        from: Date.now() - 3 * 86400000,
        hours: 3,
        status: 'done',
        paid: 54000,
      },
      {
        id: 'x2',
        club: 'nx',
        zone: 'std',
        pc: 'PC-14',
        from: Date.now() - 9 * 86400000,
        hours: 2,
        status: 'done',
        paid: 22000,
      },
    ]);
  const item = (b) => {
    const c = clubBy(b.club),
      d = new Date(b.from);
    const stl =
      b.status === 'active'
        ? [t('upcoming'), 'var(--accB)', 'var(--accT)']
        : b.status === 'cancel'
          ? [t('cancelledS'), 'rgba(255,107,97,.12)', '#FF8D85']
          : [t('done'), 'var(--s3)', 'var(--soft)'];
    return `<button class="bk-item" data-bk="${b.id}">${ph(zImg(c, b.zone), 'pcb', `<span>${b.pc}</span>`)}<div><b>${c.name}</b><span>${dt2(d)}, ${hm(d)}, ${b.night ? t('night').toLowerCase() : b.hours + ' ' + t('hours')}</span></div><span class="st" style="background:${stl[1]};color:${stl[2]}">${stl[0]}</span></button>`;
  };
  p.el.innerHTML = `<div class="hdr"><h2>${t('bookings')}</h2></div>
  ${act.length ? `<div class="sec"><h3>${t('active')}</h3></div>` + act.map(item).join('') : `<div class="empty">${ph(IMG.hall_nx, 'e')}<b>${t('noBk')}</b><p>${t('noBkS')}</p><button class="cta sm" id="findC">${t('find')}</button></div>`}
  <div class="sec" style="margin-top:16px"><h3>${t('past')}</h3></div>${past.map(item).join('')}`;
  p.el.querySelectorAll('[data-bk]').forEach(
    (b) =>
      (b.onclick = () => {
        if (BK.find((x) => x.id === b.dataset.bk)) push('ticket', { id: b.dataset.bk });
        else {
          const x = past.find((y) => y.id === b.dataset.bk);
          push('club', { id: x.club, zone: x.zone });
        }
      }),
  );
  const f = p.el.querySelector('#findC');
  if (f) f.onclick = () => setTab('clubs');
}
function pProfile(p) {
  p.el.innerHTML = `<div class="prof"><div class="ava">${U.name[0]}</div><div><h2>${U.name}</h2><span>${U.phone}</span></div></div>
  ${ph(IMG.boot, 'level', `<div class="r"><b>${IC('medal', 26)}${U.level}</b><small>${1000 - U.xp} ${t('toGold')}</small></div><div class="bar"><i style="width:${U.xp / 10}%"></i></div><small>${t('goldPerk')}</small>`)}
  <div class="stats3"><div><b>${U.hours}</b><span>${t('hoursPlayed')}</span></div><div><b>${U.visits}</b><span>${t('visits')}</span></div><div><b>${fm(U.bonus)}</b><span>${t('bonus')}</span></div></div>
  <div class="menu"><button class="mi" id="mTop">${IC('wallet')}${t('topTitle')}<span class="r">${fm(U.balance)} ${t('sum')}${IC('chev', 18)}</span></button><button class="mi" id="mHist">${IC('receipt')}${t('history')}<span class="r">${IC('chev', 18)}</span></button></div>
  <div class="menu"><div class="mi">${IC('globe')}${t('lang')}<span class="r"><span class="lang-seg"><button data-l="ru" class="${LANG === 'ru' ? 'active' : ''}">RU</button><button data-l="uz" class="${LANG === 'uz' ? 'active' : ''}">O‘Z</button></span></span></div>
  <div class="mi">${IC('bell')}${t('notif')}<span class="r"><button class="toggle ${U.notif ? 'on' : ''}" id="nT" aria-label="${t('notif')}"></button></span></div>
  <button class="mi" id="mSup">${IC('chat')}${t('support')}<span class="r">${IC('chev', 18)}</span></button><button class="mi" id="mOut" style="color:#FF8D85">${IC('exit')}${t('logout')}</button></div>`;
  const q = (s) => p.el.querySelector(s);
  q('#mTop').onclick = topupSheet;
  q('#mHist').onclick = () =>
    openSheet(
      `<h2>${t('history')}</h2><div class="hist">${U.hist.map((h) => `<div class="r"><div>${escH(h.t)}<span>${h.d}</span></div><b style="color:${h.a > 0 ? 'var(--accT)' : 'var(--text)'}">${h.a > 0 ? '+' : '−'}${fm(Math.abs(h.a))}</b></div>`).join('')}</div>`,
    );
  p.el.querySelectorAll('[data-l]').forEach(
    (b) =>
      (b.onclick = () => {
        LANG = b.dataset.l;
        STORE.setItem('maydon_app_lang', LANG);
        document.documentElement.lang = LANG === 'ru' ? 'ru' : 'uz';
        rerender();
        toast(LANG === 'ru' ? 'Язык: русский' : 'Til: o‘zbekcha', 'globe');
      }),
  );
  q('#nT').onclick = (e) => {
    U.notif = !U.notif;
    saveU();
    e.currentTarget.classList.toggle('on', U.notif);
    toast(U.notif ? t('notifOn') : t('notifOff'), 'bell');
  };
  q('#mSup').onclick = () => toast(t('supportT'), 'chat');
  q('#mOut').onclick = () => {
    STORE.removeItem('maydon_app_user');
    STORE.removeItem('maydon_app_bk');
    STORE.removeItem('maydon_app_orders');
    toast(LANG === 'ru' ? 'Вы вышли' : 'Chiqdingiz', 'exit');
    setTimeout(() => location.reload(), 900);
  };
}
/* ----- пополнение ----- */
function topupSheet() {
  let amt = 50000,
    sel = 'payme';
  const pct = { Bronze: 0, Silver: 3, Gold: 5 }[U.level];
  const draw = () => {
    openSheet(`<h2>${t('topTitle')}</h2><div class="sub">${t('topSub')}: +${pct}%</div>
  <div class="amt-input"><input id="amtI" inputmode="numeric" aria-label="${t('topTitle')}" value="${fm(amt)}"><span>${t('sum')}</span></div>
  <div class="amounts">${[20000, 50000, 100000, 200000].map((a) => `<button class="${amt === a ? 'active' : ''}" data-a="${a}">${fm(a)}</button>`).join('')}</div>
  ${PAYS.filter((m) => m.k !== 'bal')
    .map((m) => payBtn(m, sel === m.k))
    .join('')}
  <button class="cta" id="tGo" style="margin-top:14px">${t('topup')} ${fm(amt)} ${t('sum')}</button>`);
    sheet.querySelectorAll('[data-a]').forEach(
      (b) =>
        (b.onclick = () => {
          amt = +b.dataset.a;
          draw();
        }),
    );
    sheet.querySelectorAll('[data-pay]').forEach(
      (b) =>
        (b.onclick = () => {
          sel = b.dataset.pay;
          draw();
        }),
    );
    const inp = sheet.querySelector('#amtI');
    inp.oninput = () => {
      amt = +inp.value.replace(/\D/g, '') || 0;
      sheet.querySelector('#tGo').textContent = `${t('topup')} ${fm(amt)} ${t('sum')}`;
    };
    inp.onblur = () => {
      inp.value = fm(amt);
    };
    sheet.querySelector('#tGo').onclick = () => {
      if (amt < 5000) {
        toast(LANG === 'ru' ? 'Минимум 5 000 сум' : 'Kamida 5 000 so‘m', 'alert');
        return;
      }
      const m = PAYS.find((x) => x.k === sel);
      wait(t('confirming'), `${m.n()} ${t('inApp')}`);
      setTimeout(() => {
        const old = U.balance;
        U.balance += amt;
        U.bonus += Math.round((amt * pct) / 100);
        U.hist.unshift({ t: `${LANG === 'ru' ? 'Пополнение' : 'To‘ldirish'} · ${m.n()}`, a: amt, d: histD() });
        saveU();
        done(t('topped'), `+${fm(amt)} ${t('sum')}, +${fm((amt * pct) / 100)} ${t('bonus')}`, 'okT', 'OK');
        sheet.querySelector('#okT').onclick = closeSheet;
        rerender();
        const bv = document.getElementById('balV');
        if (bv) countUp(bv, old, U.balance);
      }, 1400);
    };
  };
  draw();
}
