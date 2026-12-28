/* ============ КАССА ============ */
function vCash() {
  const sh = S.shift;
  if (!sh.open) {
    $('#view').innerHTML =
      `<div class="shiftx"><img src="${IMG.hall_ca}" alt=""><div><h2>Смена закрыта</h2><p>Чтобы принимать оплату, откройте смену и посчитайте наличные в кассе.</p><button class="btn primary xl" id="osBtn">Открыть смену</button></div></div>`;
    $('#osBtn').onclick = openShiftModal;
    return;
  }
  const ops = S.ops.filter((o) => o.t >= sh.openedAt);
  const by = {};
  METHODS.forEach((m) => (by[m] = 0));
  ops.forEach((o) => {
    if (o.type !== 'Открытие смены' && o.amount > 0 && by[o.method] !== undefined) by[o.method] += o.amount;
  });
  const exp = ops.filter((o) => o.amount < 0).reduce((a, o) => a + o.amount, 0);
  $('#view').innerHTML = `<div class="stats">
   <div class="stat"><div class="l">Выручка смены</div><div class="v">${fmt(revenueShift())}</div><div class="d">с ${hm(sh.openedAt)}, кассир ${sh.cashier}</div></div>
   <div class="stat"><div class="l">Наличные в кассе</div><div class="v">${fmt(cashInDrawer())}</div><div class="d">с учётом остатка ${fmt(sh.openCash)}</div></div>
   <div class="stat"><div class="l">Онлайн (Click, Payme, Uzum)</div><div class="v">${fmt(by.Click + by.Payme + by.Uzum)}</div><div class="d">приходят на счёт клуба</div></div>
   <div class="stat"><div class="l">Расходы</div><div class="v">${fmt(-exp)}</div><div class="d">${((n) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'операция' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'операции' : 'операций'))(ops.filter((o) => o.amount < 0).length)}</div></div>
  </div>
  <div class="toolbar"><button class="btn primary" id="topupBtn">${IC('plus', 19, 2.2)}Пополнить баланс</button><button class="btn" id="expBtn">Расход из кассы</button><button class="btn" id="incBtn">Инкассация</button><button class="btn danger" id="zBtn" style="margin-left:auto">Закрыть смену (Z-отчёт)</button></div>
  <div class="cols"><div class="card"><h3>Операции смены</h3><table><tr><th>Время</th><th>Тип</th><th>Детали</th><th>Оплата</th><th class="num">Сумма</th></tr>${ops
    .slice()
    .reverse()
    .map(
      (o) =>
        `<tr><td>${hm(o.t)}</td><td>${o.type}</td><td class="hint">${o.note || ''}</td><td><span class="tag ${isOnlineMethod(o.method) ? 'b' : ''}">${o.method}</span></td><td class="num" style="font:600 16px var(--d);color:${o.amount < 0 ? '#FF9A92' : 'inherit'}">${o.amount > 0 ? '+' : ''}${fmtN(o.amount)}</td></tr>`,
    )
    .join('')}</table></div>
  <div class="card"><h3>По способам оплаты</h3>${METHODS.map((m) => `<div class="set-row"><div class="t"><b>${m}</b></div><b style="font:600 17px var(--d)">${fmt(by[m])}</b></div>`).join('')}</div></div>`;
  $('#topupBtn').onclick = () => topupModal();
  $('#expBtn').onclick = () => {
    modal(
      'Расход из кассы',
      `<div class="field"><label>Сумма, сум</label><input id="exA" type="number" value="20000"></div><div class="field"><label>На что</label><input id="exN" value="Хозтовары"></div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="exGo">Записать</button>`,
    );
    $('#exGo').onclick = () => {
      const a = +$('#exA').value;
      if (!a) return;
      addOp('Расход', -a, 'Наличные', $('#exN').value);
      closeModal();
      toast('Расход записан', fmt(a));
      render();
    };
  };
  $('#incBtn').onclick = () => {
    const c = cashInDrawer();
    modal(
      'Инкассация',
      `<div class="field"><label>Сумма к выемке, сум</label><input id="inA" type="number" value="${Math.max(0, c - 300000)}"></div><div class="hint">Сейчас в кассе ${fmt(c)}. Рекомендуем оставлять 300 000 для сдачи.</div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="inGo">Изъять</button>`,
    );
    $('#inGo').onclick = () => {
      const a = +$('#inA').value;
      if (!a || a > c) return toast('Проверьте сумму', 'Нельзя изъять больше, чем есть в кассе', 'err');
      addOp('Инкассация', -a, 'Наличные', 'Выемка владельцем');
      closeModal();
      toast('Инкассация записана', fmt(a));
      render();
    };
  };
  $('#zBtn').onclick = zReport;
}
function topupModal(cid) {
  if (!needShift()) return;
  modal(
    'Пополнить баланс',
    `<div class="field"><label>Клиент</label><select id="tuC">${S.clients.map((c) => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${c.name} · ${fmt(c.balance)}</option>`).join('')}</select></div>
  <div class="field"><label>Сумма</label><div class="seg" data-k="amt">${[20000, 50000, 100000, 200000].map((a, i) => `<button data-v="${a}" class="${i === 1 ? 'active' : ''}">${fmtN(a)}</button>`).join('')}</div><input id="tuA" type="number" value="50000" style="margin-top:8px"></div>
  <div class="field"><label>Способ оплаты</label>${methodSeg()}</div>
  <div class="total"><span>Бонус по уровню клиента</span><b id="tuB"></b></div>`,
    `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="tuGo">Пополнить</button>`,
  );
  const m = $('#modal');
  const bonus = () => {
    const c = client($('#tuC').value);
    const pct = { Bronze: 0, Silver: 3, Gold: 5 }[c.level];
    $('#tuB').textContent = `+${fmtN((+$('#tuA').value * pct) / 100)} (${c.level}, ${pct}%)`;
  };
  segBind(m, (k, v) => {
    if (k === 'amt') {
      $('#tuA').value = v;
      bonus();
    }
  });
  $('#tuA').oninput = bonus;
  $('#tuC').onchange = bonus;
  bonus();
  $('#tuGo').onclick = () => {
    const c = client($('#tuC').value),
      a = +$('#tuA').value,
      me = segVal(m, 'method');
    if (!a || a < 1000) return toast('Укажите сумму', '', 'err');
    const pct = { Bronze: 0, Silver: 3, Gold: 5 }[c.level];
    c.balance += a;
    c.bonus += Math.round((a * pct) / 100);
    addOp('Пополнение', a, me, c.name);
    toast(`Баланс ${c.name} пополнен`, `+${fmt(a)} · ${me}`);
    render();
    receipt([{ n: 'Пополнение игрового баланса', q: 1, p: a }], me, a);
  };
}
function openShiftModal() {
  modal(
    'Открыть смену',
    `<div class="field"><label>Кассир</label><select id="osC"><option>Азиз</option><option>Мадина</option><option>Жамшид</option></select></div><div class="field"><label>Наличные в кассе на начало, сум</label><input id="osA" type="number" value="${Math.max(0, cashInDrawer()) || 300000}"></div>`,
    `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="osGo">Открыть</button>`,
  );
  $('#osGo').onclick = () => {
    S.shift = { open: true, cashier: $('#osC').value, openedAt: Date.now(), openCash: +$('#osA').value };
    addOp('Открытие смены', +$('#osA').value, 'Наличные', 'Остаток в кассе');
    closeModal();
    toast('Смена открыта', `Кассир ${S.shift.cashier}`);
    render();
  };
}
function zReport() {
  const sh = S.shift,
    ops = S.ops.filter((o) => o.t >= sh.openedAt);
  const by = {};
  METHODS.forEach((m) => (by[m] = 0));
  ops.forEach((o) => {
    if (o.type !== 'Открытие смены' && o.amount > 0 && by[o.method] !== undefined) by[o.method] += o.amount;
  });
  const sessions = ops.filter((o) => o.type === 'Сеанс' || o.type === 'Продление').reduce((a, o) => a + o.amount, 0),
    bar = ops.filter((o) => o.type === 'Бар').reduce((a, o) => a + o.amount, 0),
    top = ops.filter((o) => o.type === 'Пополнение').reduce((a, o) => a + o.amount, 0);
  modal(
    'Z-отчёт и закрытие смены',
    `<div id="zr"><div class="kv"><div><div class="l">Кассир</div><div class="v">${sh.cashier}</div></div><div><div class="l">Смена</div><div class="v">${hm(sh.openedAt)} – ${hm(Date.now())}</div></div><div><div class="l">Игровое время</div><div class="v">${fmt(sessions)}</div></div><div><div class="l">Бар</div><div class="v">${fmt(bar)}</div></div><div><div class="l">Пополнения</div><div class="v">${fmt(top)}</div></div><div><div class="l">Чеков пробито</div><div class="v">${ops.filter((o) => o.amount > 0 && o.method !== 'Баланс').length}</div></div></div>
  <table style="margin-top:10px">${METHODS.map((m) => `<tr><td>${m}</td><td class="num">${fmt(by[m])}</td></tr>`).join('')}</table></div>
  <div class="field"><label>Посчитано наличных в кассе, сум</label><input id="zCash" type="number" value="${cashInDrawer()}"></div><div class="hint" id="zDiff">Расхождение: 0 сум</div>`,
    `<button class="btn" id="zPrint">Печать</button><button class="btn" data-close-modal>Отмена</button><button class="btn danger" id="zGo">Закрыть смену</button>`,
  );
  $('#zCash').oninput = () => {
    const d = +$('#zCash').value - cashInDrawer();
    $('#zDiff').innerHTML =
      `Расхождение: <b style="color:${d ? '#FF9B9B' : 'var(--accent)'}">${d > 0 ? '+' : ''}${fmt(d)}</b>${d ? ' — владелец получит уведомление в Telegram' : ''}`;
  };
  $('#zPrint').onclick = () => {
    const pa = $('#printArea');
    pa.innerHTML = '<h2>Z-отчёт</h2>' + $('#zr').innerHTML;
    pa.style.display = 'block';
    window.print();
    pa.style.display = 'none';
  };
  $('#zGo').onclick = () => {
    const d = +$('#zCash').value - cashInDrawer();
    S.shift.open = false;
    save();
    closeModal();
    toast('Смена закрыта', `Отчёт отправлен владельцу в Telegram${d ? `, расхождение ${fmt(d)}` : ''}`);
    render();
  };
}
