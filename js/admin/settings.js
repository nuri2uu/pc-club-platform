/* ============ НАСТРОЙКИ ============ */
function vSettings() {
  const st = S.settings;
  const row = (k, b, s) =>
    `<div class="set-row"><div class="t"><b>${b}</b><span>${s}</span></div><button class="switch ${st[k] ? 'on' : ''}" data-sw="${k}" aria-label="${b}"></button></div>`;
  $('#view').innerHTML =
    `<div class="cols" style="grid-template-columns:1fr 1fr"><div class="card"><h3>Онлайн-оплата</h3>${row('click', 'Click', 'Пополнение баланса и оплата брони в приложении')}${row('payme', 'Payme', 'QR на ПК и оплата в приложении')}${row('uzum', 'Uzum Bank', 'Оплата через Uzum')}<div class="hint" style="margin-top:12px">Деньги поступают напрямую на расчётный счёт клуба.</div></div>
  <div class="card"><h3>Касса и чеки</h3>${row('fiscal', 'Фискальные чеки', 'Онлайн-касса, чеки уходят в ГНК, коды ИКПУ на каждую позицию')}<div class="set-row"><div class="t"><b>Фискальный модуль</b><span>Подключён, последний чек ${hm(Date.now() - 4 * MIN)}</span></div><span class="tag g">Работает</span></div>${row('tg', 'Отчёты в Telegram', 'Владелец получает Z-отчёт и уведомления о расхождениях')}</div>
  <div class="card"><h3>Зал</h3>${row('autoLock', 'Автоблокировка', 'ПК блокируется, когда время закончилось')}${row('warn5', 'Предупреждение за 5 минут', 'Гость видит напоминание и может продлить сам')}${row('ccboot', 'Совместимость с CCBoot', 'Наш клиент работает в образе бездисковой системы')}</div>
  <div class="card"><h3>Работа без интернета</h3><p style="color:var(--soft);line-height:1.5;margin:0 0 14px">Сервер стоит прямо в клубе. Если пропал интернет или упал наш облачный сервер, зал, касса, бар и баланс клиентов продолжают работать. Когда связь вернётся, данные сами отправятся в облако.</p><button class="btn" id="testOff">${S.online ? 'Проверить: отключить интернет' : 'Вернуть интернет'}</button></div></div>`;
  $('#view')
    .querySelectorAll('[data-sw]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.sw;
          st[k] = !st[k];
          save();
          b.classList.toggle('on', st[k]);
          toast(st[k] ? 'Включено' : 'Выключено', b.getAttribute('aria-label'));
        }),
    );
  $('#testOff').onclick = toggleNet;
}
