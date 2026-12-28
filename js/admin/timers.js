/* ============ ЧАСЫ И ТАЙМЕРЫ ============ */
function clock() {
  const d = new Date();
  $('#clock').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
}
setInterval(() => {
  clock();
  tickHall();
}, 1000);
clock();
setInterval(tickTech, 2000);
let simCount = 0;
setInterval(() => {
  if (simCount < 3 && document.visibilityState === 'visible') {
    simCount++;
    simBooking();
  }
}, 75000);
render();
