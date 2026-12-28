/* ============ БАР ============ */
let CART = {},
  CART_TARGET = null,
  BARCAT = 'Все';
function vBar() {
  const cats = ['Все', ...new Set(S.products.map((p) => p.cat))];
  const busy = S.pcs.filter((p) => p.status === 'busy');
  const list = S.products.filter((p) => BARCAT === 'Все' || p.cat === BARCAT);
  const items = Object.entries(CART)
    .map(([id, q]) => ({ p: S.products.find((x) => x.id === id), q }))
    .filter((x) => x.p);
  const sum = items.reduce((a, x) => a + x.p.price * x.q, 0);
  $('#view').innerHTML =
    `<div class="shop"><div><div class="toolbar">${cats.map((c) => `<button class="chip ${BARCAT === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}<button class="btn sm" id="addProd" style="margin-left:auto">${IC('plus', 19, 2.2)}Товар</button><button class="btn sm" id="restock">Приход товара</button></div>
  <div class="prods">${list.map((p) => `<button class="prod ${p.stock <= 5 ? 'low' : ''} ${p.stock <= 0 ? 'out' : ''}" data-p="${p.id}" style="--cc:${PCOL[p.id] || '#7d8f88'}"><span class="im">${pImg(p, 40)}</span>${CART[p.id] ? `<span class="q">${CART[p.id]}</span>` : ''}<span class="pn">${p.name}</span><span class="pp">${fmtN(p.price)}</span><span class="ps">${p.stock <= 0 ? 'Нет в наличии' : p.stock <= 5 ? 'Осталось ' + p.stock + ' шт' : 'В наличии ' + p.stock}</span></button>`).join('')}</div></div>
  <div class="card cart"><h3>${CART_TARGET ? 'Заказ на ' + CART_TARGET : 'Заказ'}</h3>${items.length ? items.map((x) => `<div class="ci"><span class="th">${pImg(x.p, 24)}</span><span class="nm">${x.p.name}<br><span class="hint">${fmtN(x.p.price)} × ${x.q}</span></span><div class="qty"><button data-m="${x.p.id}" aria-label="Меньше">${IC('minus', 17, 2.2)}</button><b>${x.q}</b><button data-pl="${x.p.id}" aria-label="Больше">${IC('plus', 17, 2.2)}</button></div></div>`).join('') : '<div class="empty">Нажмите на товар, чтобы добавить его в заказ</div>'}
  <div class="field" style="margin-top:14px"><label>Куда</label><select id="cTarget"><option value="">На стойке (оплата сейчас)</option>${busy.map((p) => `<option value="${p.id}" ${CART_TARGET === p.id ? 'selected' : ''}>Принести на ${p.id} · ${client(p.client)?.name || 'Гость'}</option>`).join('')}</select></div>
  <div class="field"><label>Оплата</label>${methodSeg('method', true)}</div>
  <div class="total" style="margin-top:6px"><span>Итого</span><b>${fmt(sum)}</b></div>
  <button class="btn primary" id="sell" style="width:100%;margin-top:12px;height:54px;border-radius:27px;font-size:16px" ${items.length ? '' : 'disabled'}>Продать</button></div></div>`;
  const v = $('#view');
  v.querySelectorAll('[data-cat]').forEach(
    (b) =>
      (b.onclick = () => {
        BARCAT = b.dataset.cat;
        vBar();
      }),
  );
  v.querySelectorAll('[data-p]').forEach(
    (b) =>
      (b.onclick = () => {
        const p = S.products.find((x) => x.id === b.dataset.p);
        if ((CART[p.id] || 0) >= p.stock) return toast('Больше нет на складе', '', 'warn');
        CART[p.id] = (CART[p.id] || 0) + 1;
        vBar();
      }),
  );
  v.querySelectorAll('[data-pl]').forEach(
    (b) =>
      (b.onclick = () => {
        const p = S.products.find((x) => x.id === b.dataset.pl);
        if (CART[p.id] < p.stock) CART[p.id]++;
        vBar();
      }),
  );
  v.querySelectorAll('[data-m]').forEach(
    (b) =>
      (b.onclick = () => {
        CART[b.dataset.m]--;
        if (CART[b.dataset.m] <= 0) delete CART[b.dataset.m];
        vBar();
      }),
  );
  $('#cTarget').onchange = (e) => {
    CART_TARGET = e.target.value || null;
    const h = v.querySelector('.cart h3');
    h.textContent = CART_TARGET ? 'Заказ на ' + CART_TARGET : 'Заказ';
  };
  segBind(v);
  $('#sell').onclick = () => {
    if (!needShift()) return;
    const me = segVal(v, 'method');
    const tgt = $('#cTarget').value;
    if (me === 'Баланс') {
      const p = pcById(tgt);
      const c = p && client(p.client);
      if (!c) return toast('Оплата с баланса', 'Выберите ПК, за которым сидит клиент с аккаунтом', 'warn');
      if (c.balance < sum) return toast('Не хватает баланса', `${c.name}: ${fmt(c.balance)}`, 'err');
      c.balance -= sum;
    }
    items.forEach((x) => (x.p.stock -= x.q));
    addOp(
      'Бар',
      sum,
      me,
      items.map((x) => x.p.name + (x.q > 1 ? ' ×' + x.q : '')).join(', ') + (tgt ? ', на ' + tgt : ''),
    );
    toast('Продано', `${fmt(sum)} · ${me}${tgt ? ' · заказ принесут на ' + tgt : ''}`);
    const low = items.filter((x) => x.p.stock <= 5 && x.p.stock > 0);
    if (low.length)
      setTimeout(
        () => toast('Заканчивается товар', low.map((x) => `${x.p.name}: ${x.p.stock} шт`).join(', '), 'warn'),
        700,
      );
    if (me !== 'Баланс')
      receipt(
        items.map((x) => ({ n: x.p.name, q: x.q, p: x.p.price, ikpu: '10202001001000000' })),
        me,
        sum,
      );
    CART = {};
    CART_TARGET = null;
    vBar();
    renderNav();
  };
  $('#addProd').onclick = () => {
    modal(
      'Новый товар',
      `<div class="kv" style="grid-template-columns:1fr"><div class="field" style="padding:0;background:none"><label>Название</label><input id="npN" placeholder="Пицца"></div></div><div class="kv"><div class="field" style="padding:0;background:none"><label>Цена продажи</label><input id="npP" type="number" value="20000"></div><div class="field" style="padding:0;background:none"><label>Закупка</label><input id="npC" type="number" value="12000"></div><div class="field" style="padding:0;background:none"><label>Количество</label><input id="npS" type="number" value="10"></div><div class="field" style="padding:0;background:none"><label>Категория</label><select id="npK"><option>Еда</option><option>Напитки</option><option>Снеки</option><option>Услуги</option></select></div></div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="npGo">Добавить</button>`,
    );
    $('#npGo').onclick = () => {
      const n = $('#npN').value.trim();
      if (!n) return toast('Введите название', '', 'err');
      S.products.push({
        id: uid(),
        name: n,
        price: +$('#npP').value,
        cost: +$('#npC').value,
        stock: +$('#npS').value,
        cat: $('#npK').value,
      });
      save();
      closeModal();
      toast('Товар добавлен', n);
      vBar();
    };
  };
  $('#restock').onclick = () => {
    modal(
      'Приход товара',
      `<div class="field"><label>Товар</label><select id="rsP">${S.products.map((p) => `<option value="${p.id}">${p.name}, сейчас ${p.stock}</option>`).join('')}</select></div><div class="field"><label>Пришло, шт</label><input id="rsQ" type="number" value="24"></div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="rsGo">Оприходовать</button>`,
    );
    $('#rsGo').onclick = () => {
      const p = S.products.find((x) => x.id === $('#rsP').value);
      p.stock += +$('#rsQ').value;
      save();
      closeModal();
      toast('Склад обновлён', `${p.name}: ${p.stock} шт`);
      vBar();
    };
  };
}
