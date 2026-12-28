/* ================= ЯЗЫК, ТЕМА ================= */
document.documentElement.style.setProperty('--room', `url(${IMG.hall_ca})`);
document.querySelectorAll('[data-ic]').forEach((e) => {
  const [k, s] = e.dataset.ic.split(':');
  e.innerHTML = IC(k, +s);
});
function setLang(l) {
  LANG = l;
  ST.lang = l;
  save();
  document.documentElement.lang = l;
  ZSPEC.std = ['RTX 4060', T('240 Гц', '240 Hz'), T('Кресло 150°', 'Kreslo 150°')];
  ZSPEC.vip = ['RTX 4070 Ti', T('QHD 280 Гц', 'QHD 280 Hz'), T('Кресло 165°', 'Kreslo 165°')];
  ZSPEC.boot = ['RTX 4080', T('360 Гц', '360 Hz'), T('Для команды', 'Jamoa uchun')];
  clubBy('gz').spec.vip = ['GeForce RTX', T('240 Гц', '240 Hz'), T('Игровое кресло', 'O‘yin kreslosi')];
  renderChat();
  if (stack.length) render(true);
  $('#cIn').textContent = T('Сообщение', 'Xabar');
  $('#botSub').textContent = T('бот', 'bot');
  $('#menuBtn').innerHTML = IC('pad', 20) + T('Открыть', 'Ochish');
  ['#botName', '#mName', '#tName'].forEach((q) => ($(q).textContent = BOT_NAME()));
}
function setTheme(th) {
  document.body.classList.toggle('light', th === 'light');
}
$('#menuBtn').onclick = openMini;
$('#toast').onclick = () => {
  const e = $('#toast');
  e.classList.remove('show');
  if (e.dataset.bot === '1' && !IN_TG) closeMini();
};
$('#hL').onclick = () => {
  if (stack.length > 1) pop();
  else TG.close();
};
$('#hR').onclick = () =>
  TG.popup(
    BOT_NAME(),
    T('Мини-приложение для брони ПК в клубах Узбекистана.', 'O‘zbekiston klublarida joy bron qilish uchun mini-ilova.'),
    [
      { id: 'set', text: T('Настройки', 'Sozlamalar') },
      { id: 'ok', text: 'OK' },
    ],
  ).then((id) => {
    if (id === 'set') home();
  });
$('#mbtn').onclick = () => {
  if (!$('#mbtn').disabled && TG._main) TG._main();
};
const clk = () => {
  const d = new Date();
  $('#sbClock').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
  document.querySelectorAll('[data-cd]').forEach((e) => {
    e.textContent = cdText(+e.dataset.cd - Date.now());
  });
};
clk();
setInterval(clk, 1000);

function fit() {
  const ph = document.querySelector('.phone');
  if (IN_TG || innerWidth <= 860) {
    ph.style.zoom = '';
    return;
  }
  const z = Math.min(1, (innerHeight - 32) / 868);
  ph.style.zoom = z < 1 ? z : '';
}
addEventListener('resize', fit);
fit();
