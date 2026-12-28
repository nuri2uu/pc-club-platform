/* ================= НАВИГАЦИЯ ================= */
let stack = [];
function go(name, args = {}, reset) {
  if (reset) stack = [];
  disposeV3();
  stack.push({ name, args });
  render();
  TG.hap('light');
}
function pop() {
  if (stack.length < 2) {
    TG.close();
    return;
  }
  disposeV3();
  stack.pop();
  render(true);
}
function home() {
  disposeV3();
  stack = [{ name: 'home', args: {} }];
  render(true);
}
const cur = () => stack[stack.length - 1];
function render(back) {
  const p = cur();
  if (!p) return;
  const v = $('#view');
  TG.back(stack.length > 1, pop);
  TG.main(null);
  ({ home: vHome, club: vClub, book: vBook, ticket: vTicket, topup: vTopup, v3d: vV3d, bookings: vBookings })[p.name](
    p,
    v,
  );
  const pg = v.querySelector('.pg');
  if (pg && back) pg.classList.add('back');
  if (!back) v.scrollTop = 0;
  $('#hSub').textContent = T('мини-приложение', 'mini-ilova');
}
