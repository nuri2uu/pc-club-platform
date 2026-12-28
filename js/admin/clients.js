/* ============ КЛИЕНТЫ ============ */
let CSORT = 'visits';
function vClients() {
  const q = ($('#gsearch').value || '').toLowerCase();
  const list = S.clients
    .filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '§'),
    )
    .sort((a, b) => b[CSORT] - a[CSORT]);
  $('#view').innerHTML =
    `<div class="toolbar"><button class="btn primary" id="ncBtn">${IC('plus', 19, 2.2)}Новый клиент</button><span class="hint" style="margin:0 4px 0 12px">Сортировать</span>${[
      ['visits', 'по визитам'],
      ['balance', 'по балансу'],
      ['bonus', 'по бонусам'],
    ]
      .map(([k, l]) => `<button class="chip ${CSORT === k ? 'active' : ''}" data-s="${k}">${l}</button>`)
      .join('')}</div>
  <div class="card" style="padding:8px 12px;overflow-x:auto"><table><tr><th>Клиент</th><th>Телефон</th><th>Уровень</th><th class="num">Визиты</th><th class="num">Бонусы</th><th class="num">Баланс</th><th></th></tr>${list
    .map(
      (c) =>
        `<tr class="click" data-c="${c.id}"><td><div class="person"><i>${c.name
          .split(' ')
          .map((x) => x[0])
          .join('')
          .slice(
            0,
            2,
          )}</i><b>${c.name}</b></div></td><td class="hint">${c.phone}</td><td><span class="tag ${c.level === 'Gold' ? 'o' : c.level === 'Silver' ? 'b' : ''}">${c.level}</span></td><td class="num">${c.visits}</td><td class="num">${fmtN(c.bonus)}</td><td class="num"><b>${fmtN(c.balance)}</b></td><td class="num"><button class="btn sm" data-tu="${c.id}">Пополнить</button></td></tr>`,
    )
    .join('')}</table>${list.length ? '' : '<div class="empty">Никого не нашли</div>'}</div>`;
  const v = $('#view');
  v.querySelectorAll('[data-s]').forEach(
    (b) =>
      (b.onclick = () => {
        CSORT = b.dataset.s;
        vClients();
      }),
  );
  v.querySelectorAll('[data-tu]').forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        topupModal(b.dataset.tu);
      }),
  );
  v.querySelectorAll('[data-c]').forEach((r) => (r.onclick = () => clientCard(r.dataset.c)));
  $('#ncBtn').onclick = () => {
    modal(
      'Новый клиент',
      `<div class="field"><label>Имя</label><input id="ncN" placeholder="Имя Фамилия"></div><div class="field"><label>Телефон</label><input id="ncP" value="+998 "></div><div class="hint">Клиент получит SMS с паролем для входа на ПК и в приложение.</div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="ncGo">Создать</button>`,
    );
    $('#ncGo').onclick = () => {
      const n = $('#ncN').value.trim(),
        p = $('#ncP').value.trim();
      if (!n || p.replace(/\D/g, '').length < 12)
        return toast('Проверьте имя и телефон', 'Телефон в формате +998 XX XXX-XX-XX', 'err');
      S.clients.unshift({ id: uid(), name: n, phone: p, balance: 0, bonus: 0, visits: 0, level: 'Bronze' });
      save();
      closeModal();
      toast('Клиент создан', n);
      vClients();
    };
  };
}
function clientCard(id) {
  const c = client(id);
  const ops = S.ops
    .filter((o) => (o.note || '').includes(c.name))
    .slice(-6)
    .reverse();
  const at = S.pcs.find((p) => p.client === id && p.status === 'busy');
  modal(
    c.name,
    `<div class="kv"><div><div class="l">Телефон</div><div class="v">${c.phone}</div></div><div><div class="l">Уровень</div><div class="v">${c.level}</div></div><div><div class="l">Баланс</div><div class="v">${fmt(c.balance)}</div></div><div><div class="l">Бонусы</div><div class="v">${fmtN(c.bonus)}</div></div><div><div class="l">Визитов</div><div class="v">${c.visits}</div></div><div><div class="l">Сейчас</div><div class="v">${at ? 'за ' + at.id : 'не в клубе'}</div></div></div>
  <div><b>Последние операции</b>${ops.length ? `<table>${ops.map((o) => `<tr><td>${hm(o.t)}</td><td>${o.type}</td><td class="num">${fmtN(o.amount)}</td></tr>`).join('')}</table>` : '<div class="hint" style="margin-top:6px">Пока нет операций в этой смене</div>'}</div>`,
    `<button class="btn" id="ccBonus">Списать бонусы</button><button class="btn primary" id="ccTop">Пополнить</button>`,
  );
  $('#ccTop').onclick = () => topupModal(id);
  $('#ccBonus').onclick = () => {
    if (c.bonus < 1000) return toast('Мало бонусов', 'Списать можно от 1 000', 'warn');
    const b = Math.floor(c.bonus / 1000) * 1000;
    c.bonus -= b;
    c.balance += b;
    save();
    toast('Бонусы переведены на баланс', `+${fmt(b)}`);
    clientCard(id);
    if (S.view === 'clients') vClients();
  };
}
