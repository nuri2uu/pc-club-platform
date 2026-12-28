/* ================= TIMERS ================= */
setInterval(() => {
  document.querySelectorAll('[data-cd]').forEach((e) => (e.textContent = cdText(+e.dataset.cd - Date.now())));
  const d = new Date();
  document.getElementById('sbTime').textContent = d.getHours() + ':' + pad(d.getMinutes());
}, 1000);
document.getElementById('sbTime').textContent = new Date().getHours() + ':' + pad(new Date().getMinutes());
document.documentElement.lang = LANG === 'ru' ? 'ru' : 'uz';
document.documentElement.style.setProperty('--room', `url(${IMG.hall_ca})`);
setTab('home');
function fit() {
  const ph = document.querySelector('.phone');
  if (innerWidth <= 820) {
    ph.style.zoom = '';
    return;
  }
  const z = Math.min(1.15, (innerHeight - 32) / 872);
  ph.style.zoom = Math.abs(z - 1) > 0.01 ? z : '';
}
addEventListener('resize', fit);
fit();
