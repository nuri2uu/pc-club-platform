/* ============ ТАРИФЫ ============ */
function vTariff() {
  const tr = S.tariffs;
  $('#view').innerHTML = `<div class="cols" style="grid-template-columns:1fr 1fr">
  <div class="card"><h3>Базовая цена за час</h3>${Object.entries(S.zones)
    .map(
      ([k, z]) =>
        `<div class="zcard"><img src="${zoneImg(k)}" alt=""><div><b>${z.name}</b><span class="hint">${z.desc}</span></div><input type="number" step="1000" data-zp="${k}" value="${z.price}" aria-label="${z.name}"><span class="hint">сум</span></div>`,
    )
    .join('')}</div>
  <div class="card"><h3>Пакеты</h3><table><tr><th>Название</th><th>Зона</th><th class="num">Часов</th><th class="num">Цена</th><th></th></tr>${S.packages.map((p) => `<tr><td>${p.name}</td><td>${S.zones[p.zone].name}</td><td class="num">${p.hours}</td><td class="num">${fmtN(p.price)}</td><td class="num"><button class="btn sm ghost" data-delpk="${p.id}">Удалить</button></td></tr>`).join('')}</table><button class="btn sm" id="addPk" style="margin-top:12px">${IC('plus', 19, 2.2)}Пакет</button></div></div>
  <div class="card" style="margin-top:14px"><h3>Коэффициенты по дням и времени</h3><p class="hint" style="margin:-6px 0 12px">Цена = базовая × коэффициент. Например, вечер пятницы ×1,3 для Стандарта = ${fmt(S.zones.std.price * tr.mult[1][2])}/час</p>
  <table class="tgrid"><tr><th></th>${tr.periods.map((p) => `<th style="text-align:center">${p}</th>`).join('')}</tr>${tr.days.map((d, i) => `<tr><td><b>${d}</b></td>${tr.periods.map((_, j) => `<td><input type="number" step="0.1" data-m="${i}-${j}" value="${tr.mult[i][j]}"></td>`).join('')}</tr>`).join('')}</table></div>
  <div style="margin-top:16px;display:flex;gap:10px"><button class="btn primary" id="saveTr">Сохранить тарифы</button><span class="hint" style="align-self:center">Новые цены сразу появятся на ПК и в приложении</span></div>`;
  const v = $('#view');
  $('#saveTr').onclick = () => {
    v.querySelectorAll('[data-zp]').forEach((i) => (S.zones[i.dataset.zp].price = +i.value));
    v.querySelectorAll('[data-m]').forEach((i) => {
      const [a, b] = i.dataset.m.split('-');
      tr.mult[a][b] = +i.value;
    });
    save();
    toast('Тарифы сохранены', 'Изменения применены на всех ПК');
    vTariff();
  };
  v.querySelectorAll('[data-delpk]').forEach(
    (b) =>
      (b.onclick = () => {
        S.packages = S.packages.filter((p) => p.id !== b.dataset.delpk);
        save();
        toast('Пакет удалён', '');
        vTariff();
      }),
  );
  $('#addPk').onclick = () => {
    modal(
      'Новый пакет',
      `<div class="field"><label>Название</label><input id="pkN" value="Утро 4 часа"></div><div class="kv" style="grid-template-columns:1fr 1fr 1fr"><div class="field" style="padding:0;background:none"><label>Зона</label><select id="pkZ">${Object.entries(
        S.zones,
      )
        .map(([k, z]) => `<option value="${k}">${z.name}</option>`)
        .join(
          '',
        )}</select></div><div class="field" style="padding:0;background:none"><label>Часов</label><input id="pkH" type="number" value="4"></div><div class="field" style="padding:0;background:none"><label>Цена</label><input id="pkP" type="number" value="35000"></div></div>`,
      `<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="pkGo">Добавить</button>`,
    );
    $('#pkGo').onclick = () => {
      S.packages.push({
        id: uid(),
        name: $('#pkN').value,
        zone: $('#pkZ').value,
        hours: +$('#pkH').value,
        price: +$('#pkP').value,
      });
      save();
      closeModal();
      toast('Пакет добавлен', '');
      vTariff();
    };
  };
}
