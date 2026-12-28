/* ============ КОМПЬЮТЕРЫ: УПРАВЛЕНИЕ И МОНИТОРИНГ ============ */
const HW = {
  std: {
    cpu: 'Intel Core i5-13400F',
    gpu: 'GeForce RTX 4060 8 ГБ',
    ram: 16,
    disk: 'SSD NVMe 512 ГБ',
    mon: '27" 240 Гц',
  },
  vip: {
    cpu: 'Intel Core i7-13700F',
    gpu: 'GeForce RTX 4070 Ti 12 ГБ',
    ram: 32,
    disk: 'SSD NVMe 1 ТБ',
    mon: '27" QHD 280 Гц',
  },
  boot: {
    cpu: 'AMD Ryzen 7 7800X3D',
    gpu: 'GeForce RTX 4080 16 ГБ',
    ram: 32,
    disk: 'SSD NVMe 2 ТБ',
    mon: '25" 360 Гц',
  },
};
const GAMEPROC = [
  'cs2.exe',
  'dota2.exe',
  'VALORANT.exe',
  'TslGame.exe',
  'FortniteClient.exe',
  'GTA5.exe',
  'LeagueClient.exe',
  'FC25.exe',
];
const PROCNAME = {
  'cs2.exe': 'Counter-Strike 2',
  'dota2.exe': 'Dota 2',
  'VALORANT.exe': 'Valorant',
  'TslGame.exe': 'PUBG',
  'FortniteClient.exe': 'Fortnite',
  'GTA5.exe': 'GTA V',
  'LeagueClient.exe': 'League of Legends',
  'FC25.exe': 'EA FC 25',
  'club-lock.exe': 'Экран блокировки',
  'explorer.exe': 'Рабочий стол',
};
const CLIENT_VER = '1.4.2';
const hex2 = (r) =>
  Math.floor(r() * 256)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
let SELPC = new Set(),
  PCTAB = 'mon',
  PCF = 'all',
  TECH_OPEN = null;
function ensureTech() {
  const r = rnd(42);
  S.pcs.forEach((p, i) => {
    if (p.tech) return;
    const on = p.status === 'busy' || p.status === 'booked' || (p.status === 'free' && r() < 0.62);
    const game = p.status === 'busy';
    p.tech = {
      power: on ? 'on' : 'off',
      cpuT: on ? (game ? 62 : 38) : 24,
      gpuT: on ? (game ? 71 : 35) : 24,
      cpu: on ? (game ? 58 : 4) : 0,
      gpu: on ? (game ? 86 : 2) : 0,
      ram: on ? (game ? 63 : 23) : 0,
      ping: 1 + Math.floor(r() * 4),
      up: on ? Math.floor(600 + r() * 9 * 3600) : 0,
      ver: CLIENT_VER,
      ip: '192.168.10.' + (11 + i),
      mac: 'D8:BB:C1:' + hex2(r) + ':' + hex2(r) + ':' + hex2(r),
      proc: game ? GAMEPROC[Math.floor(r() * GAMEPROC.length)] : 'club-lock.exe',
      mouse: true,
      kb: true,
      head: true,
      hot: false,
      hist: { c: [], g: [] },
      killed: [],
    };
    if (p.status === 'off') p.tech.power = 'off';
    fillHist(p.tech);
  });
  if (!S.techSeeded) {
    const set = (id, f) => {
      const p = pcById(id);
      if (p && p.tech) f(p.tech, p);
    };
    set('VIP-05', (t, p) => {
      t.hot = true;
      t.power = 'on';
      if (p.status !== 'busy') {
        p.status = 'busy';
        p.client = S.clients[4].id;
        p.start = Date.now() - 40 * MIN;
        p.end = Date.now() + 80 * MIN;
        p.paid = S.zones.vip.price * 2;
      }
      t.proc = 'cs2.exe';
      t.cpu = 64;
      t.gpu = 95;
      t.cpuT = 66;
      t.gpuT = 88;
      t.ram = 66;
      fillHist(t);
    });
    set('PC-11', (t) => {
      t.mouse = false;
    });
    set('PC-19', (t) => {
      t.head = false;
    });
    ['PC-06', 'PC-14', 'VIP-08'].forEach((id) =>
      set(id, (t) => {
        t.ver = '1.3.9';
      }),
    );
    S.games = [
      {
        id: 'cs2',
        name: 'Counter-Strike 2',
        launcher: 'Steam',
        ver: '1.40.5.8',
        size: 34,
        upd: 1.2,
        st: 'upd',
        prog: 0,
      },
      { id: 'dota', name: 'Dota 2', launcher: 'Steam', ver: '7.37e', size: 58, upd: 0, st: 'ok', prog: 0 },
      { id: 'val', name: 'Valorant', launcher: 'Riot', ver: '9.11', size: 42, upd: 2.6, st: 'upd', prog: 0 },
      { id: 'pubg', name: 'PUBG: Battlegrounds', launcher: 'Steam', ver: '32.2', size: 41, upd: 0, st: 'ok', prog: 0 },
      { id: 'fn', name: 'Fortnite', launcher: 'Epic', ver: '33.10', size: 38, upd: 0, st: 'ok', prog: 0 },
      { id: 'lol', name: 'League of Legends', launcher: 'Riot', ver: '14.24', size: 22, upd: 0, st: 'ok', prog: 0 },
      { id: 'gta', name: 'GTA V', launcher: 'Rockstar', ver: '1.70', size: 105, upd: 0, st: 'ok', prog: 0 },
      { id: 'fc', name: 'EA SPORTS FC 25', launcher: 'EA', ver: '1.12', size: 55, upd: 0.8, st: 'upd', prog: 0 },
    ];
    S.power = { autoOff: true, autoOn: true, night: true, morning: false };
    S.techSeeded = true;
    save();
  }
}
function fillHist(t) {
  t.hist = { c: [], g: [] };
  for (let k = 0; k < 40; k++) {
    const n = () => Math.random() * 3 - 1.5;
    t.hist.c.push(Math.round(t.cpuT + n()));
    t.hist.g.push(Math.round(t.gpuT + n()));
  }
}
function alertsOf(p) {
  const t = p.tech,
    a = [];
  if (!t) return a;
  if (t.power === 'on' && t.gpuT >= 83) a.push(['r', 'Перегрев видеокарты ' + Math.round(t.gpuT) + '°']);
  if (t.power === 'on' && !t.mouse) a.push(['o', 'Мышь не подключена']);
  if (t.power === 'on' && !t.kb) a.push(['o', 'Клавиатура не подключена']);
  if (t.power === 'on' && !t.head) a.push(['o', 'Наушники не подключены']);
  if (t.ver !== CLIENT_VER && t.power !== 'off')
    a.push(['b', t.updating ? 'Клиент обновляется…' : 'Клиент ' + t.ver + ', нужно ' + CLIENT_VER]);
  return a;
}
const shortAlert = (p) => {
  const t = p.tech;
  if (!t) return '';
  if (t.power !== 'on') return IC('power', 14) + pwLabel(t);
  const a = alertsOf(p).filter((x) => x[0] !== 'b')[0];
  if (!a) return '';
  return (
    IC('alert', 14) +
    (a[1].startsWith('Перегрев')
      ? Math.round(t.gpuT) + '° видеокарта'
      : a[1].startsWith('Мышь')
        ? 'нет мыши'
        : a[1].startsWith('Клав')
          ? 'нет клавиатуры'
          : 'нет наушников')
  );
};
let GAMES_DIRTY = false;
const listIds = (a) => (a.length > 4 ? a.slice(0, 4).join(', ') + ` и ещё ${a.length - 4}` : a.join(', '));
function simTech() {
  const now = Date.now(),
    wentOn = [],
    wentOff = [],
    upd = [];
  S.pcs.forEach((p) => {
    const t = p.tech;
    if (!t) return;
    if (p.status === 'busy' && t.power === 'off') powerAct(p, 'on');
    if (t.until && now >= t.until) {
      const nx = t.next;
      delete t.until;
      delete t.next;
      t.power = nx;
      if (nx === 'on') {
        t.up = 0;
        t.proc = 'club-lock.exe';
        wentOn.push(p.id);
      } else if (nx === 'off') {
        wentOff.push(p.id);
      }
    }
    if (t.updating && now >= t.updating) {
      delete t.updating;
      t.ver = CLIENT_VER;
      upd.push(p.id);
    }
    if (t.power === 'on') {
      if (p.status !== 'busy' && GAMEPROC.includes(t.proc)) t.proc = 'club-lock.exe';
      else if (p.status === 'busy' && !p.locked && t.proc === 'club-lock.exe' && Math.random() < 0.2)
        t.proc = GAMEPROC[Math.floor(Math.random() * GAMEPROC.length)];
    }
    if (t.power !== 'on') {
      t.cpu = 0;
      t.gpu = 0;
      t.ram = 0;
      t.cpuT = Math.max(24, t.cpuT - 3);
      t.gpuT = Math.max(24, t.gpuT - 3);
    } else {
      const game = p.status === 'busy' && GAMEPROC.includes(t.proc);
      const tc = game ? 55 + Math.random() * 25 : 2 + Math.random() * 7,
        tg = game ? 78 + Math.random() * 20 : 1 + Math.random() * 5;
      t.cpu += (tc - t.cpu) * 0.4;
      t.gpu += (tg - t.gpu) * 0.4;
      t.ram = game ? 58 + Math.random() * 14 : 21 + Math.random() * 6;
      t.cpuT += (36 + t.cpu * 0.42 + Math.random() * 3 - t.cpuT) * 0.35;
      t.gpuT += (33 + t.gpu * 0.44 + (t.hot ? 17 : 0) + Math.random() * 3 - t.gpuT) * 0.35;
      t.up += 2;
      t.ping = Math.max(1, Math.min(9, t.ping + (Math.random() < 0.2 ? (Math.random() < 0.5 ? -1 : 1) : 0)));
    }
    t.hist.c.push(Math.round(t.cpuT));
    t.hist.g.push(Math.round(t.gpuT));
    if (t.hist.c.length > 40) {
      t.hist.c.shift();
      t.hist.g.shift();
    }
  });
  if (wentOn.length)
    toast(
      wentOn.length === 1 ? `${wentOn[0]} включён` : `Включились ${wentOn.length} ПК`,
      (wentOn.length > 1 ? listIds(wentOn) + '. ' : '') + 'Клиент запущен, экран заблокирован до начала сеанса',
    );
  if (wentOff.length)
    toast(
      wentOff.length === 1 ? `${wentOff[0]} выключен` : `Выключились ${wentOff.length} ПК`,
      wentOff.length > 1 ? listIds(wentOff) : '',
    );
  if (upd.length)
    toast(
      upd.length === 1
        ? `${upd[0]}: клиент обновлён до ${CLIENT_VER}`
        : `Клиент обновлён до ${CLIENT_VER} на ${upd.length} ПК`,
      upd.length > 1 ? listIds(upd) : '',
    );
  S.games &&
    S.games.forEach((g) => {
      if (g.st === 'progress') {
        g.prog = Math.min(100, g.prog + 4 + Math.random() * 7);
        if (g.prog >= 100) {
          g.st = 'ok';
          g.upd = 0;
          g.prog = 0;
          g.ver = bumpVer(g.ver);
          GAMES_DIRTY = true;
          toast(`${g.name} обновлена`, `Новая версия на всех ${S.pcs.length} ПК, гостям ничего ждать не нужно`);
        }
      }
    });
}
function bumpVer(v) {
  const m = v.match(/(\d+)(?!.*\d)/);
  return m ? v.slice(0, m.index) + (+m[1] + 1) + v.slice(m.index + m[1].length) : v;
}
const upT = (s) => {
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return h ? `${h} ч ${m} мин` : `${m} мин`;
};
const pwLabel = (t) =>
  ({ on: 'Включён', off: 'Выключен', booting: 'Включается…', shutting: 'Выключается…', rebooting: 'Перезагрузка…' })[
    t.power
  ];
const pwColor = (t) =>
  ({
    on: 'var(--accent)',
    off: 'var(--off)',
    booting: 'var(--book)',
    shutting: 'var(--book)',
    rebooting: 'var(--book)',
  })[t.power];
const tCol = (v) => (v >= 83 ? '#FF9B9B' : v >= 72 ? 'var(--book)' : 'var(--text)');
function meter(v, col) {
  return `<div class="meter"><i style="width:${Math.min(100, v)}%;background:${col || 'var(--accent)'}"></i></div>`;
}
function powerAct(p, act) {
  const t = p.tech;
  if (!t) return;
  const now = Date.now();
  if (act === 'on') {
    if (t.power !== 'off') return false;
    t.power = 'booting';
    t.until = now + 4500 + Math.random() * 2500;
    t.next = 'on';
    return true;
  }
  if (act === 'off') {
    if (t.power !== 'on') return false;
    if (p.status === 'busy') {
      const c = client(p.client),
        left = p.end - now,
        refund = Math.max(0, Math.floor(((left / HOUR) * S.zones[p.zone].price) / 1000) * 1000);
      if (c && refund) c.balance += refund;
      p.status = 'free';
      delete p.client;
      delete p.end;
      delete p.start;
      p.locked = false;
    }
    t.power = 'shutting';
    t.until = now + 2500 + Math.random() * 1500;
    t.next = 'off';
    return true;
  }
  if (act === 'reboot') {
    if (t.power !== 'on') return false;
    const d = 6000 + Math.random() * 3000;
    t.power = 'rebooting';
    t.until = now + d;
    t.next = 'on';
    if (p.status === 'busy') p.end += d + 15000;
    return true;
  }
  if (act === 'lock') {
    p.locked = true;
    return true;
  }
  if (act === 'unlock') {
    p.locked = false;
    return true;
  }
  if (act === 'update') {
    if (t.ver === CLIENT_VER || t.power !== 'on') return false;
    t.updating = now + 4000 + Math.random() * 3000;
    return true;
  }
  return false;
}
function bulk(act, ids) {
  const list = ids.map(pcById).filter(Boolean);
  if (!list.length) return toast('Выберите компьютеры', 'Отметьте галочками нужные ПК', 'warn');
  const busy = list.filter((p) => p.status === 'busy');
  const names = {
    on: 'Включить',
    off: 'Выключить',
    reboot: 'Перезагрузить',
    lock: 'Заблокировать',
    unlock: 'Разблокировать',
    update: 'Обновить клиент',
  };
  const run = () => {
    let n = 0;
    list.forEach((p) => {
      if (powerAct(p, act)) n++;
    });
    save();
    closeModal();
    const one = list.length === 1;
    const done = (
      one
        ? {
            on: 'включается',
            off: 'выключается',
            reboot: 'перезагружается',
            lock: 'заблокирован',
            unlock: 'разблокирован',
            update: 'обновляет клиент',
          }
        : {
            on: 'включаются',
            off: 'выключаются',
            reboot: 'перезагружаются',
            lock: 'заблокированы',
            unlock: 'разблокированы',
            update: 'обновляют клиент',
          }
    )[act];
    const sub =
      act === 'reboot' && busy.length
        ? 'Время гостя на паузе, продолжится после загрузки'
        : act === 'off' && busy.length
          ? 'Сеансы завершены, остаток времени вернулся на баланс'
          : act === 'on'
            ? 'Команда отправлена по сети (Wake-on-LAN)'
            : act === 'lock'
              ? 'Экран гостя заблокирован'
              : '';
    if (n) toast(one ? `${list[0].id} ${done}` : `${n} ПК ${done}`, sub);
    else
      toast(
        'Нечего делать',
        act === 'update' ? 'На выбранных ПК уже последняя версия' : 'Выбранные ПК уже в нужном состоянии',
        'warn',
      );
    if (S.view === 'pcs') {
      if (PCTAB === 'mon') renderPcsBody();
      else vPcs();
    } else if (S.view === 'hall') {
      vHall();
      renderTop();
    }
    if (TECH_OPEN) openTech(TECH_OPEN);
    else if (SEL) openPC(SEL);
  };
  if ((act === 'off' || act === 'reboot') && busy.length) {
    modal(
      `${names[act]} ${list.length === 1 ? list[0].id : list.length + ' ПК'}?`,
      `<p>${
        list.length === 1
          ? `На ${list[0].id} сейчас играет гость.`
          : `На <b>${busy.length}</b> из них сейчас играют: ${busy
              .slice(0, 6)
              .map((p) => p.id)
              .join(', ')}${busy.length > 6 ? '…' : ''}.`
      }</p><p class="hint" style="font-size:14px">${act === 'reboot' ? 'Время гостей встанет на паузу и продолжится, когда ПК загрузится. Сохранения игр не потеряются.' : 'Сеанс завершится, неиспользованное время вернётся на баланс гостя.'}</p>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn danger" id="bkGo">${names[act]}</button>`,
    );
    $('#bkGo').onclick = run;
  } else run();
}
function vPcs() {
  ensureTech();
  const on = S.pcs.filter((p) => p.tech.power === 'on').length,
    att = S.pcs.filter((p) => alertsOf(p).length).length;
  const gpuAvg = Math.round(
    S.pcs.filter((p) => p.tech.power === 'on').reduce((a, p) => a + p.tech.gpuT, 0) / Math.max(1, on),
  );
  const old = S.pcs.filter((p) => p.tech.ver !== CLIENT_VER).length,
    updG = S.games.filter((g) => g.st !== 'ok').length;
  let html = `<div class="toolbar">${[
    ['mon', 'Мониторинг'],
    ['games', 'Игры и обновления' + (updG ? ` · ${updG}` : '')],
    ['power', 'Расписание и энергия'],
  ]
    .map(([k, l]) => `<button class="chip ${PCTAB === k ? 'active' : ''}" data-pt="${k}">${l}</button>`)
    .join('')}</div>`;
  if (PCTAB === 'mon') {
    html += `<div class="stats" id="pcStats"></div>
    <div class="toolbar"><label class="chk-l"><input type="checkbox" id="selAll"> Выбрать все</label>
    ${[
      ['all', 'Все'],
      ['on', 'Включены'],
      ['off', 'Выключены'],
      ['att', 'Требуют внимания'],
    ]
      .map(([k, l]) => `<button class="chip ${PCF === k ? 'active' : ''}" data-pf="${k}">${l}</button>`)
      .join('')}
    <span class="hint" id="selN" style="margin-left:auto"></span></div>
    <div class="toolbar bulkbar">
      <button class="btn sm" data-bulk="on">${IC('power', 18)}Включить</button><button class="btn sm" data-bulk="reboot">${IC('repeat', 18)}Перезагрузить</button><button class="btn sm" data-bulk="off">${IC('power', 18)}Выключить</button>
      <button class="btn sm" data-bulk="lock">${IC('lock', 18)}Блокировать</button><button class="btn sm" data-bulk="unlock">${IC('unlock', 18)}Снять блок</button>
      <button class="btn sm" data-bulk="msg">${IC('chat', 18)}Сообщение</button><button class="btn sm" data-bulk="run">${IC('play', 18)}Запустить</button><button class="btn sm" data-bulk="update">${IC('up', 18)}Обновить</button>
    </div>
    <div class="card" style="padding:8px 12px;overflow-x:auto"><table class="ptable"><thead><tr><th style="width:34px"></th><th>ПК</th><th>Питание</th><th>Сейчас</th><th>Процессор</th><th>Видеокарта</th><th>ОЗУ</th><th>Периферия</th><th>Работает</th><th>Внимание</th></tr></thead><tbody id="pcBody"></tbody></table></div>`;
  } else if (PCTAB === 'games') {
    const tot = S.games.reduce((a, g) => a + g.size, 0);
    html += `<div class="stats"><div class="stat"><div class="l">Игр установлено</div><div class="v">${S.games.length}</div><div class="d">${fmtN(tot)} ГБ на каждом ПК</div></div><div class="stat"><div class="l">Ждут обновления</div><div class="v">${S.games.filter((g) => g.st === 'upd').length}</div><div class="d">${S.games
      .filter((g) => g.st === 'upd')
      .reduce((a, g) => a + g.upd, 0)
      .toFixed(1)
      .replace(
        '.',
        ',',
      )} ГБ скачать</div></div><div class="stat"><div class="l">Версия клиента</div><div class="v">${CLIENT_VER}</div><div class="d">${old ? `${old} ПК на старой версии` : 'на всех ПК последняя версия'}</div></div><div class="stat"><div class="l">Обновление</div><div class="v">ночью</div><div class="d">в 05:00, когда зал пустой</div></div></div>
    <div class="toolbar"><button class="btn primary" id="updAll">${IC('up', 19)}Обновить всё сейчас</button><button class="btn" id="chkUpd">Проверить обновления</button>${old ? `<button class="btn" id="updClient">Обновить клиент на ${old} ПК</button>` : ''}<span class="hint" style="margin-left:auto">Игра скачивается один раз и раздаётся на все ПК по сети клуба</span></div>
    <div class="card" style="padding:8px 12px;overflow-x:auto"><table><tr><th>Игра</th><th>Лаунчер</th><th>Версия</th><th class="num">Размер</th><th>Статус</th><th class="num">ПК</th><th></th></tr>${S.games.map((g) => `<tr><td><b>${g.name}</b></td><td class="hint">${g.launcher}</td><td>${g.ver}</td><td class="num">${g.size} ГБ</td><td style="width:260px">${g.st === 'ok' ? '<span class="tag g">Актуальна</span>' : g.st === 'upd' ? `<span class="tag o">Есть обновление · ${String(g.upd).replace('.', ',')} ГБ</span>` : `<div style="display:flex;align-items:center;gap:10px" data-gp="${g.id}"><div class="meter" style="flex:1;width:auto"><i style="width:${g.prog}%;background:var(--busy)"></i></div><span class="hint">${Math.round(g.prog)}%</span></div>`}</td><td class="num">${S.pcs.length} / ${S.pcs.length}</td><td class="num">${g.st === 'upd' ? `<button class="btn sm primary" data-gu="${g.id}">Обновить</button>` : g.st === 'ok' ? `<button class="btn sm ghost" data-gv="${g.id}">Проверить файлы</button>` : ''}</td></tr>`).join('')}</table></div>`;
  } else {
    const P = S.power,
      offFree = S.pcs.filter((p) => p.status === 'free' && p.tech.power === 'off').length;
    const row = (k, b, s) =>
      `<div class="set-row"><div class="t"><b>${b}</b><span>${s}</span></div><button class="switch ${P[k] ? 'on' : ''}" data-pw="${k}" aria-label="${b}"></button></div>`;
    html += `<div class="cols" style="grid-template-columns:1fr 1fr"><div class="card"><h3>Автоматически</h3>${row('autoOff', 'Выключать свободные ПК через 15 минут', 'Если на ПК никто не сел, он выключится сам')}${row('autoOn', 'Включать ПК за 10 минут до брони', 'Гость приходит, а место уже загружено и готово')}${row('night', 'Перезагрузка в 05:00', 'Свободные ПК перезагружаются и ставят обновления игр')}${row('morning', 'Включать весь зал в 09:00', 'Для клубов, которые открываются утром')}</div>
    <div class="card"><h3>Сейчас</h3><div class="big-time"  id="offFreeN">${offFree}</div><p style="color:var(--soft);margin:0 0 14px">свободных ПК выключено, чтобы не тратить электричество. Игровой ПК с монитором в простое берёт примерно 0,1–0,15 кВт·ч в час.</p><div class="grid-btn"><button class="btn" id="wakeAll">${IC('power', 19)}Включить все</button><button class="btn" id="sleepAll">${IC('moon', 19)}Выключить все</button></div></div></div>`;
  }
  $('#view').innerHTML = html;
  const v = $('#view');
  v.querySelectorAll('[data-pt]').forEach(
    (b) =>
      (b.onclick = () => {
        PCTAB = b.dataset.pt;
        vPcs();
      }),
  );
  if (PCTAB === 'mon') {
    v.querySelectorAll('[data-pf]').forEach(
      (b) =>
        (b.onclick = () => {
          PCF = b.dataset.pf;
          SELPC.clear();
          vPcs();
        }),
    );
    $('#selAll').onchange = (e) => {
      filteredPcs().forEach((p) => (e.target.checked ? SELPC.add(p.id) : SELPC.delete(p.id)));
      selUI();
    };
    v.querySelectorAll('[data-bulk]').forEach(
      (b) =>
        (b.onclick = () => {
          const a = b.dataset.bulk,
            ids = [...SELPC];
          if (a === 'msg') return msgModal(ids);
          if (a === 'run') return runModal(ids);
          bulk(a, ids);
        }),
    );
    renderPcsBody();
  } else if (PCTAB === 'games') {
    v.querySelectorAll('[data-gu]').forEach(
      (b) =>
        (b.onclick = () => {
          const g = S.games.find((x) => x.id === b.dataset.gu);
          g.st = 'progress';
          g.prog = 0;
          save();
          toast(`Обновляем ${g.name}`, `${String(g.upd).replace('.', ',')} ГБ, сначала на сервер клуба, потом на ПК`);
          vPcs();
        }),
    );
    v.querySelectorAll('[data-gv]').forEach(
      (b) =>
        (b.onclick = () => {
          const g = S.games.find((x) => x.id === b.dataset.gv);
          toast(`${g.name}: файлы в порядке`, `Проверено на ${S.pcs.length} ПК, повреждённых файлов нет`);
        }),
    );
    $('#updAll').onclick = () => {
      const l = S.games.filter((g) => g.st === 'upd');
      if (!l.length) return toast('Всё уже обновлено', '');
      l.forEach((g) => {
        g.st = 'progress';
        g.prog = 0;
      });
      save();
      toast(`Обновляем ${l.length} игры`, 'Играющим гостям это не мешает');
      vPcs();
    };
    $('#chkUpd').onclick = () => {
      const c = S.games.filter((g) => g.st === 'ok');
      if (Math.random() < 0.6 && c.length) {
        const g = c[Math.floor(Math.random() * c.length)];
        g.st = 'upd';
        g.upd = +(0.3 + Math.random() * 3).toFixed(1);
        save();
        toast('Найдено обновление', `${g.name}: ${String(g.upd).replace('.', ',')} ГБ`, 'warn');
      } else toast('Новых обновлений нет', 'Проверено в Steam, Riot, Epic, EA и Rockstar');
      vPcs();
    };
    const uc = $('#updClient');
    if (uc)
      uc.onclick = () => {
        bulk(
          'update',
          S.pcs.filter((p) => p.tech.ver !== CLIENT_VER).map((p) => p.id),
        );
        setTimeout(vPcs, 100);
      };
  } else {
    v.querySelectorAll('[data-pw]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.pw;
          S.power[k] = !S.power[k];
          save();
          b.classList.toggle('on', S.power[k]);
          toast(S.power[k] ? 'Включено' : 'Выключено', b.getAttribute('aria-label'));
        }),
    );
    $('#wakeAll').onclick = () => {
      bulk(
        'on',
        S.pcs.filter((p) => p.status === 'free' && p.tech.power === 'off').map((p) => p.id),
      );
      setTimeout(vPcs, 100);
    };
    $('#sleepAll').onclick = () => {
      bulk(
        'off',
        S.pcs.filter((p) => p.status === 'free' && p.tech.power === 'on').map((p) => p.id),
      );
      setTimeout(vPcs, 100);
    };
  }
}
function filteredPcs() {
  const q = ($('#gsearch').value || '').toLowerCase();
  return S.pcs.filter(
    (p) =>
      (PCF === 'all' ||
        (PCF === 'on' && p.tech.power === 'on') ||
        (PCF === 'off' && p.tech.power !== 'on') ||
        (PCF === 'att' && alertsOf(p).length)) &&
      (!q || p.id.toLowerCase().includes(q)),
  );
}
function pcCells(p) {
  const t = p.tech,
    al = alertsOf(p),
    c = client(p.client),
    off = t.power !== 'on',
    dash = '<span class="hint">—</span>';
  return [
    `<b>${p.id}</b><div class="hint">${S.zones[p.zone].name}</div>`,
    `<span class="dot" style="background:${pwColor(t)}"></span>${pwLabel(t)}${p.locked ? ', блок' : ''}`,
    off
      ? dash
      : `${PROCNAME[t.proc] || t.proc}<div class="hint">${c ? c.name : p.status === 'busy' ? 'Гость' : 'нет игрока'}</div>`,
    off
      ? dash
      : `<span style="color:${tCol(t.cpuT)}">${Math.round(t.cpuT)}°</span> · ${Math.round(t.cpu)}%${meter(t.cpu)}`,
    off
      ? dash
      : `<span style="color:${tCol(t.gpuT)}">${Math.round(t.gpuT)}°</span> · ${Math.round(t.gpu)}%${meter(t.gpu, t.gpuT >= 83 ? 'var(--danger)' : 'var(--busy)')}`,
    off ? dash : Math.round(t.ram) + '%',
    off
      ? dash
      : `<span title="Мышь" class="pf ${t.mouse ? '' : 'bad'}">${IC('mouse', 19)}</span><span title="Клавиатура" class="pf ${t.kb ? '' : 'bad'}">${IC('kbd', 19)}</span><span title="Наушники" class="pf ${t.head ? '' : 'bad'}">${IC('headset', 19)}</span>`,
    `<span class="hint">${off ? '—' : upT(t.up)}</span>`,
    al.length ? al.map((a) => `<span class="tag ${a[0]}">${a[1]}</span>`).join(' ') : dash,
  ];
}
function selUI() {
  const list = filteredPcs();
  document.querySelectorAll('#pcBody tr[data-tp]').forEach((tr) => {
    const on = SELPC.has(tr.dataset.tp);
    tr.classList.toggle('selrow', on);
    const cb = tr.querySelector('input');
    if (cb) cb.checked = on;
  });
  $('#selN').textContent = SELPC.size ? `Выбрано: ${SELPC.size}` : 'Отметьте ПК, чтобы управлять несколькими сразу';
  document.querySelectorAll('.bulkbar .btn').forEach((b) => (b.disabled = !SELPC.size));
  const sa = $('#selAll');
  if (sa) sa.checked = !!list.length && list.every((p) => SELPC.has(p.id));
}
function renderPcsBody(full = true) {
  if (S.view !== 'pcs' || PCTAB !== 'mon') return;
  const body = $('#pcBody');
  if (!body) return;
  const on = S.pcs.filter((p) => p.tech.power === 'on'),
    att = S.pcs.filter((p) => alertsOf(p).length);
  const gpuAvg = Math.round(on.reduce((a, p) => a + p.tech.gpuT, 0) / Math.max(1, on.length));
  $('#pcStats').innerHTML =
    `<div class="stat"><div class="l">Включено</div><div class="v">${on.length} / ${S.pcs.length}</div><div class="bar"><i style="width:${(on.length / S.pcs.length) * 100}%"></i></div></div><div class="stat"><div class="l">Средняя t° видеокарт</div><div class="v" style="color:${tCol(gpuAvg)}">${gpuAvg}°</div><div class="d">по включённым ПК</div></div><div class="stat"><div class="l">Требуют внимания</div><div class="v" style="color:${att.length ? 'var(--book)' : 'var(--text)'}">${att.length}</div><div class="d">${
      att
        .slice(0, 4)
        .map((p) => p.id)
        .join(', ') || 'всё в порядке'
    }</div></div><div class="stat"><div class="l">Сеть</div><div class="v">${Math.round(on.reduce((a, p) => a + p.tech.ping, 0) / Math.max(1, on.length))} мс</div><div class="d">до сервера клуба</div></div>`;
  const list = filteredPcs(),
    ids = list.map((p) => p.id).join(',');
  if (!full && body.dataset.ids === ids) {
    list.forEach((p) => {
      const tr = body.querySelector(`tr[data-tp="${p.id}"]`);
      if (!tr) return;
      pcCells(p).forEach((h, i) => {
        const td = tr.children[i + 1];
        if (td && td._h !== h) {
          td.innerHTML = h;
          td._h = h;
        }
      });
    });
    return;
  }
  body.dataset.ids = ids;
  body.innerHTML =
    list
      .map(
        (p) =>
          `<tr class="click ${SELPC.has(p.id) ? 'selrow' : ''}" data-tp="${p.id}"><td><input type="checkbox" class="chk" data-sel="${p.id}" ${SELPC.has(p.id) ? 'checked' : ''} aria-label="Выбрать ${p.id}"></td>${pcCells(
            p,
          )
            .map((h) => `<td>${h}</td>`)
            .join('')}</tr>`,
      )
      .join('') || '<tr><td colspan="10" class="empty">Ничего не найдено</td></tr>';
  body.querySelectorAll('tr[data-tp]').forEach((tr) => {
    const p = pcById(tr.dataset.tp);
    pcCells(p).forEach((h, i) => {
      tr.children[i + 1]._h = h;
    });
  });
  selUI();
  body.querySelectorAll('[data-sel]').forEach((cb) => {
    cb.onclick = (e) => e.stopPropagation();
    cb.onchange = () => {
      cb.checked ? SELPC.add(cb.dataset.sel) : SELPC.delete(cb.dataset.sel);
      selUI();
    };
  });
  body.querySelectorAll('[data-tp]').forEach(
    (r) =>
      (r.onclick = (e) => {
        if (e.target.closest('td:first-child')) return;
        openTech(r.dataset.tp);
      }),
  );
  body.querySelectorAll('td:first-child').forEach(
    (td) =>
      (td.onclick = (e) => {
        if (e.target.matches('input')) return;
        const cb = td.querySelector('input');
        if (cb) {
          cb.checked = !cb.checked;
          cb.onchange();
        }
      }),
  );
}
function msgModal(ids) {
  if (!ids.length) return toast('Выберите компьютеры', '', 'warn');
  modal(
    `Сообщение на ${ids.length} ПК`,
    `<div class="field"><label>Текст появится поверх игры</label><textarea id="bmT" rows="3">Через 10 минут технический перерыв, сохраните игру</textarea></div>`,
    `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="bmGo">Отправить</button>`,
  );
  $('#bmGo').onclick = () => {
    closeModal();
    toast(`Сообщение отправлено на ${ids.length} ПК`, $('#bmT').value);
  };
}
function runModal(ids) {
  if (!ids.length) return toast('Выберите компьютеры', '', 'warn');
  const apps = ['Steam', 'Epic Games', 'Riot Client', 'Battle.net', 'Discord', 'OBS Studio', 'Проверка диска'];
  modal(
    `Запустить на ${ids.length} ПК`,
    `<div class="field"><label>Программа</label><div class="seg" data-k="app">${apps.map((a, i) => `<button data-v="${a}" class="${i === 0 ? 'active' : ''}">${a}</button>`).join('')}</div></div><div class="hint">Программа откроется у гостя поверх экрана. На заблокированных ПК запустится в фоне.</div>`,
    `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="rnGo">Запустить</button>`,
  );
  segBind($('#modal'));
  $('#rnGo').onclick = () => {
    const a = segVal($('#modal'), 'app');
    closeModal();
    toast(`${a} запущен на ${ids.length} ПК`, '');
  };
}
function spark(arr, col, max = 100, min = 20, w = 376, h = 70) {
  if (arr.length < 2) return '';
  const pts = arr
    .map((v, i) => `${(i / 39) * w},${h - ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * h}`)
    .join(' ');
  return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
}
function drawScreen(cv, p) {
  const x = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    t = p.tech,
    tm = Date.now() / 1000,
    k = W / 376;
  const F = (w, sz) => `${w} ${Math.round(sz * k)}px Onest,Arial`;
  x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
  if (t.power !== 'on') {
    x.fillStyle = '#05080A';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#6E8A7E';
    x.font = F(600, 13);
    x.textAlign = 'center';
    x.fillText(pwLabel(t), W / 2, H / 2);
    x.textAlign = 'left';
    return;
  }
  if (!GAMEPROC.includes(t.proc)) {
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#080B0B');
    g.addColorStop(1, '#10291F');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const r = 22 * k;
    x.fillStyle = '#2FD07C';
    x.beginPath();
    x.roundRect
      ? x.roundRect(W / 2 - r, H / 2 - 2.3 * r, 2 * r, 2 * r, 9 * k)
      : x.rect(W / 2 - r, H / 2 - 2.3 * r, 2 * r, 2 * r);
    x.fill();
    x.fillStyle = '#06120D';
    x.font = `800 ${Math.round(24 * k)}px Tektur,Arial`;
    x.textAlign = 'center';
    x.fillText('CA', W / 2, H / 2 - 0.95 * r);
    x.fillStyle = '#ECF3EF';
    x.font = F(700, 15);
    x.fillText(t.proc === 'explorer.exe' ? 'Рабочий стол' : 'Cyber Arena · ' + p.id, W / 2, H / 2 + 18 * k);
    x.fillStyle = '#9DB5AA';
    x.font = F(500, 10.5);
    x.fillText(
      t.proc === 'explorer.exe'
        ? 'игра закрыта, время гостя идёт'
        : p.locked
          ? 'ПК на паузе у администратора'
          : 'Войдите по номеру телефона или QR',
      W / 2,
      H / 2 + 36 * k,
    );
    x.textAlign = 'left';
    return;
  }
  const a = GA[t.proc] || 'dunes',
    im = GIM[a],
    z = 1.1 + 0.05 * Math.sin(tm * 0.31 + p.id.charCodeAt(3)),
    ox = Math.sin(tm * 0.43) * 0.04,
    oy = Math.cos(tm * 0.37) * 0.03;
  x.fillStyle = '#070b0c';
  x.fillRect(0, 0, W, H);
  if (im && im.complete && im.naturalWidth) {
    const iw = im.naturalWidth,
      ih = im.naturalHeight,
      sw = iw / z,
      sh = ih / z;
    x.drawImage(im, (iw - sw) * (0.5 + ox * 4), (ih - sh) * (0.5 + oy * 4), sw, sh, 0, 0, W, H);
  }
  let g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,.28)');
  g.addColorStop(0.3, 'rgba(0,0,0,0)');
  g.addColorStop(0.7, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.45)');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  if (['cs2.exe', 'VALORANT.exe', 'TslGame.exe', 'FortniteClient.exe'].includes(t.proc)) {
    x.strokeStyle = 'rgba(255,255,255,.85)';
    x.lineWidth = 1.6 * k;
    x.beginPath();
    const cx = W / 2,
      cy = H / 2,
      A = 3 * k,
      B = 8 * k;
    x.moveTo(cx - B, cy);
    x.lineTo(cx - A, cy);
    x.moveTo(cx + A, cy);
    x.lineTo(cx + B, cy);
    x.moveTo(cx, cy - B);
    x.lineTo(cx, cy - A);
    x.moveTo(cx, cy + A);
    x.lineTo(cx, cy + B);
    x.stroke();
  }
  x.fillStyle = 'rgba(4,8,9,.62)';
  x.beginPath();
  x.roundRect(10 * k, H - 30 * k, 74 * k, 20 * k, 6 * k);
  x.fill();
  x.fillStyle = '#5CE6A0';
  x.beginPath();
  x.roundRect(16 * k, H - 22 * k, 46 * k, 4 * k, 2 * k);
  x.fill();
  x.fillStyle = '#fff';
  x.font = F(700, 10);
  x.fillText('100', 65 * k, H - 16.5 * k);
  x.font = F(700, 8.5);
  const lab = (PROCNAME[t.proc] || t.proc) + ', ' + Math.round(140 + t.gpu * 1.6) + ' FPS';
  const lw = x.measureText(lab).width + 12 * k;
  x.fillStyle = 'rgba(4,8,9,.62)';
  x.beginPath();
  x.roundRect(W - lw - 8 * k, 8 * k, lw, 17 * k, 6 * k);
  x.fill();
  x.fillStyle = '#fff';
  x.fillText(lab, W - lw - 2 * k, 19.5 * k);
}
let TECH_SIG = '';
const techSig = (p) => {
  const t = p.tech;
  return [t.power, p.locked, t.ver, !!t.updating, t.proc, t.killed.join(), p.status, p.client || ''].join('|');
};
function techKv(p) {
  const t = p.tech,
    hw = HW[p.zone],
    c = client(p.client),
    on = t.power === 'on';
  return `<div><div class="l">Процессор</div><div class="v" style="color:${tCol(t.cpuT)}">${on ? Math.round(t.cpuT) + '° · ' + Math.round(t.cpu) + '%' : '—'}</div></div><div><div class="l">Видеокарта</div><div class="v" style="color:${tCol(t.gpuT)}">${on ? Math.round(t.gpuT) + '° · ' + Math.round(t.gpu) + '%' : '—'}</div></div><div><div class="l">Память</div><div class="v">${on ? Math.round((t.ram * hw.ram) / 100) + ' / ' + hw.ram + ' ГБ' : '—'}</div></div><div><div class="l">Сеть</div><div class="v">${on ? t.ping + ' мс' : '—'}</div></div><div><div class="l">Работает</div><div class="v">${on ? upT(t.up) : '—'}</div></div><div><div class="l">Игрок</div><div class="v">${c ? c.name : p.status === 'busy' ? 'Гость' : '—'}</div></div>`;
}
const techSpark = (t) =>
  `<line x1="0" x2="376" y1="${70 - ((83 - 20) / 80) * 70}" y2="${70 - ((83 - 20) / 80) * 70}" stroke="#FF5D5D" stroke-dasharray="4 4" opacity=".5"/>${spark(t.hist.c, '#4C8DFF')}${spark(t.hist.g, '#22A565')}`;
const techAlerts = (p) =>
  alertsOf(p)
    .map(
      (a) =>
        `<div class="alert-row ${a[0]}">${IC('alert', 18)}<span>${a[1]}${a[1].startsWith('Перегрев') ? ' · проверьте вентиляторы и пыль' : a[1].startsWith('Клиент ' + p.tech.ver) ? ' · <a href="#" data-upd>обновить</a>' : ''}</span></div>`,
    )
    .join('');
function bindAlerts(p) {
  const up = $('#tkAl') && $('#tkAl').querySelector('[data-upd]');
  if (up)
    up.onclick = (e) => {
      e.preventDefault();
      bulk('update', [p.id]);
    };
}
function openTech(id) {
  ensureTech();
  TECH_OPEN = id;
  SEL = null;
  document.querySelectorAll('.pc.sel').forEach((e) => e.classList.remove('sel'));
  const p = pcById(id),
    t = p.tech,
    hw = HW[p.zone];
  const bodyEl = $('#drBody'),
    sc = $('#drawer').classList.contains('open') && $('#drTitle').dataset.tk === id ? bodyEl.scrollTop : 0;
  const procs =
    t.power !== 'on'
      ? []
      : [
          [t.proc, GAMEPROC.includes(t.proc) ? Math.round(((t.ram * hw.ram * 0.55) / 100) * 1024) : 180],
          ['club-client.exe', 95],
          ['steam.exe', 260],
          ['discord.exe', 310],
          ['nvcontainer.exe', 60],
          ['explorer.exe', 120],
        ].filter((v, i, a) => a.findIndex((z) => z[0] === v[0]) === i && !t.killed.includes(v[0]));
  const on = t.power === 'on';
  drawer(
    `${p.id} <span class="tag" id="tkTag" style="vertical-align:middle;color:${pwColor(t)}">${pwLabel(t)}</span>`,
    `
  <div class="hint" style="margin-top:-6px">${S.zones[p.zone].name} · ${hw.gpu} · IP ${t.ip}</div>
  <div class="screen-box"><canvas id="scr" width="752" height="424"></canvas><span class="live">${on ? '<i></i>Экран гостя' : 'Нет изображения'}</span></div>
  <div class="grid-btn"><button class="btn" id="shotBtn" ${on ? '' : 'disabled'}>${IC('camera', 19)}Скриншот</button><button class="btn" id="rdpBtn" ${on ? '' : 'disabled'}>${IC('monitor', 19)}Подключиться</button></div>
  <div class="grid-btn" style="grid-template-columns:repeat(4,1fr)"><button class="btn sm" data-pa="on" ${t.power !== 'off' ? 'disabled' : ''}>${IC('power', 17)}Вкл</button><button class="btn sm" data-pa="reboot" ${on ? '' : 'disabled'}>${IC('repeat', 17)}Рестарт</button><button class="btn sm" data-pa="off" ${on ? '' : 'disabled'}>${IC('moon', 17)}Выкл</button><button class="btn sm" data-pa="${p.locked ? 'unlock' : 'lock'}">${IC(p.locked ? 'unlock' : 'lock', 17)}${p.locked ? 'Открыть' : 'Блок'}</button></div>
  <div id="tkAl">${techAlerts(p)}</div>
  <div class="kv" id="tkKv">${techKv(p)}</div>
  <div class="card" style="padding:12px 14px"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mute);margin-bottom:6px"><span>Температура, 80 секунд</span><span><span class="lg" style="font-size:13px;gap:12px"><span><span class="sw" style="background:#4C8DFF"></span>Процессор</span><span><span class="sw" style="background:#22A565"></span>Видеокарта</span></span></span></div><svg id="tkSpark" viewBox="0 0 376 70" width="100%" height="70" preserveAspectRatio="none">${techSpark(t)}</svg></div>
  <div><b style="font-size:13px">Процессы</b>${procs.length ? `<table style="margin-top:6px">${procs.map((pr) => `<tr><td style="padding:8px 6px">${pr[0]}<div class="hint">${PROCNAME[pr[0]] || ''}</div></td><td class="num hint" style="padding:8px 6px">${pr[1]} МБ</td><td class="num" style="padding:8px 6px">${pr[0] === 'club-client.exe' ? '<span class="hint">защищён</span>' : `<button class="btn sm ghost" data-kill="${pr[0]}">Завершить</button>`}</td></tr>`).join('')}</table>` : `<div class="hint" style="margin-top:6px">${t.power === 'off' ? 'ПК выключен' : pwLabel(t)}</div>`}</div>
  <div><b style="font-size:13px">Периферия</b><div class="kv" style="grid-template-columns:1fr 1fr 1fr;margin-top:6px">${[
    ['Мышь', t.mouse],
    ['Клавиатура', t.kb],
    ['Наушники', t.head],
  ]
    .map(
      ([l, ok]) =>
        `<div><div class="l">${l}</div><div class="v">${!on ? '—' : ok ? '<span style="color:var(--accent)">OK</span>' : '<span style="color:#FF9B9B">нет</span>'}</div></div>`,
    )
    .join('')}</div></div>
  <div><b style="font-size:13px">Железо</b><table style="margin-top:6px;font-size:13px">${[
    ['Процессор', hw.cpu],
    ['Видеокарта', hw.gpu],
    ['Память', hw.ram + ' ГБ DDR5'],
    ['Диск', hw.disk],
    ['Монитор', hw.mon],
    ['IP', t.ip],
    ['MAC', t.mac],
    ['Версия клиента', t.ver + (t.updating ? ' · обновляется…' : '')],
  ]
    .map(
      (r) => `<tr><td class="hint" style="padding:7px 6px">${r[0]}</td><td style="padding:7px 6px">${r[1]}</td></tr>`,
    )
    .join('')}</table></div>`,
  );
  $('#drTitle').dataset.tk = id;
  TECH_SIG = techSig(p);
  const cv = $('#scr');
  drawScreen(cv, p);
  $('#drBody').scrollTop = sc;
  $('#drBody')
    .querySelectorAll('[data-pa]')
    .forEach((b) => (b.onclick = () => bulk(b.dataset.pa, [id])));
  $('#drBody')
    .querySelectorAll('[data-kill]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const n = b.dataset.kill;
          if (GAMEPROC.includes(n)) {
            t.proc = 'explorer.exe';
          } else t.killed.push(n);
          save();
          toast(`${n} завершён на ${p.id}`, GAMEPROC.includes(n) ? 'Игра закрыта, время гостя идёт' : '');
          openTech(id);
        }),
    );
  bindAlerts(p);
  $('#shotBtn').onclick = () => {
    drawScreen(cv, p);
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = `${p.id}-${hm(Date.now()).replace(':', '-')}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Скриншот сохранён', `${p.id}, ${hm(Date.now())}. Файл в папке «Загрузки»`);
  };
  $('#rdpBtn').onclick = () => rdp(p);
}
function liveTech() {
  const p = pcById(TECH_OPEN);
  if (!p) return;
  if (techSig(p) !== TECH_SIG) return openTech(TECH_OPEN);
  const t = p.tech,
    kv = $('#tkKv'),
    sp = $('#tkSpark'),
    al = $('#tkAl'),
    cv = $('#scr');
  if (kv) kv.innerHTML = techKv(p);
  if (sp) sp.innerHTML = techSpark(t);
  if (al) {
    const h = techAlerts(p);
    if (al._h !== h) {
      al.innerHTML = h;
      al._h = h;
      bindAlerts(p);
    }
  }
  if (cv) drawScreen(cv, p);
}
let RDP = null;
function rdp(p) {
  modal(
    `Удалённый доступ · ${p.id}`,
    `<div class="screen-box" style="border-radius:12px"><canvas id="rdpC" width="960" height="540" style="width:100%;display:block"></canvas><span class="live"><i></i>В эфире</span></div><div class="seg" data-k="rm"><button data-v="view" class="active">Только просмотр</button><button data-v="ctrl">Управление мышью и клавиатурой</button></div><div class="hint">Гость видит значок, что администратор подключён. Все подключения записываются в журнал.</div>`,
    `<button class="btn" data-close-modal id="rdpX">Отключиться</button>`,
  );
  $('#modal').style.width = 'min(980px,94vw)';
  const cv = $('#rdpC');
  clearInterval(RDP);
  RDP = setInterval(() => {
    if (!$('#mback').classList.contains('show') || !document.body.contains(cv)) {
      clearInterval(RDP);
      return;
    }
    drawScreen(cv, p);
  }, 120);
  drawScreen(cv, p);
  segBind($('#modal'), (k, v) =>
    toast(
      v === 'ctrl' ? 'Управление включено' : 'Только просмотр',
      v === 'ctrl' ? `Вы управляете ${p.id}, гость предупреждён` : '',
    ),
  );
}
function tickTech() {
  ensureTech();
  simTech();
  if (S.view === 'pcs') {
    if (PCTAB === 'mon') renderPcsBody(false);
    else if (PCTAB === 'games') {
      if (GAMES_DIRTY) {
        GAMES_DIRTY = false;
        vPcs();
      } else
        S.games.forEach((g) => {
          const el = document.querySelector(`[data-gp="${g.id}"]`);
          if (el && g.st === 'progress') {
            el.querySelector('i').style.width = g.prog + '%';
            el.querySelector('.hint').textContent = Math.round(g.prog) + '%';
          }
        });
    } else {
      const el = $('#offFreeN');
      if (el) el.textContent = S.pcs.filter((p) => p.status === 'free' && p.tech.power === 'off').length;
    }
  }
  GAMES_DIRTY = false;
  if (TECH_OPEN && $('#drawer').classList.contains('open') && $('#drTitle').dataset.tk === TECH_OPEN) liveTech();
  if (S.view === 'hall')
    S.pcs.forEach((p) => {
      const el = document.querySelector(`.pc[data-id="${p.id}"] .pw`);
      if (!el) return;
      const s = p.status === 'off' ? '' : shortAlert(p);
      if (el._s !== s) {
        el._s = s;
        el.innerHTML = s;
        el.className = 'pw' + (p.tech.power !== 'on' ? '' : ' w');
      }
      if (p.status === 'free') {
        const w = document.querySelector(`.pc[data-id="${p.id}"] .who`);
        if (w) w.textContent = freeWho(p);
      }
    });
  if (S.view === 'hall')
    document.querySelectorAll('.mt[data-id]').forEach((el) => {
      const p = pcById(el.dataset.id),
        d = el.querySelector('.md');
      if (!p || !d || !p.tech) return;
      const c =
        'md ' +
        (p.tech.power !== 'on' && p.status !== 'off' ? 'offp' : alertsOf(p).some((a) => a[0] !== 'b') ? 'warn' : '');
      if (d.className !== c) d.className = c;
    });
  if (S.view === 'pcs') renderTop();
  if (Math.random() < 0.3) save();
}
const freeWho = (p) => 'Готов к игре';
