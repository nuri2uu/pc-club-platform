/* ============ ФИСКАЛЬНЫЙ ЧЕК ============ */
function receipt(items, method, total) {
  const qr = Array.from(
    { length: 144 },
    (_, i) => `<i style="opacity:${(((Math.sin(i * 12.9898 + total) * 43758.5453) % 1) + 1) % 1 > 0.5 ? 1 : 0}"></i>`,
  ).join('');
  const no = Math.floor(100000 + Math.random() * 899999);
  modal(
    'Фискальный чек',
    `<div class="receipt" id="rc">
  <div style="text-align:center;font-weight:700">ООО «CYBER ARENA»<br>ИНН 309 876 543</div>
  <div style="text-align:center">г. Ташкент, Чиланзар, 9-кв.</div><hr>
  ${items.map((i) => `<div class="r"><span>${i.n}${i.q > 1 ? ' ×' + i.q : ''}</span><span>${fmtN(i.p * i.q)}</span></div><div style="font-size:11px;color:#556">ИКПУ ${i.ikpu || '10305001001000000'}</div>`).join('')}
  <hr><div class="r"><b>ИТОГО</b><b>${fmtN(total)} сум</b></div>
  <div class="r"><span>в т.ч. НДС 12%</span><span>${fmtN((total * 12) / 112)}</span></div>
  <div class="r"><span>Оплата</span><span>${method}</span></div><hr>
  <div class="r"><span>Чек №${no}</span><span>${new Date().toLocaleString('ru-RU')}</span></div>
  <div class="r"><span>ФМ</span><span>UZ170703100${no % 1000}</span></div>
  <div class="qr">${qr}</div>
  <div style="text-align:center;font-size:11px;margin-top:6px">${S.online ? 'Чек отправлен в ГНК' : 'Чек сохранён, отправится в ГНК при появлении интернета'}</div>
  </div>`,
    `<button class="btn" data-close-modal>Закрыть</button><button class="btn primary" id="printRc">Печать</button>`,
  );
  $('#printRc').onclick = () => {
    const pa = $('#printArea');
    pa.innerHTML = $('#rc').outerHTML;
    pa.style.display = 'block';
    window.print();
    pa.style.display = 'none';
  };
}
