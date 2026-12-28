/* ================= TOAST / SHEET ================= */
let tt;
function toast(msg, icon = 'check') {
  const e = document.getElementById('toast');
  e.innerHTML = `${IC(icon, 24)}<span>${msg}</span>`;
  e.classList.add('show');
  clearTimeout(tt);
  tt = setTimeout(() => e.classList.remove('show'), 2800);
}
const sheet = document.getElementById('sheet'),
  sback = document.getElementById('sback');
function openSheet(html, onClose) {
  const s = sheet.classList.contains('show') ? sheet.scrollTop : 0;
  sheet.innerHTML = '<div class="grab"></div>' + html;
  sheet.classList.add('show');
  sback.classList.add('show');
  sheet._close = onClose;
  sheet.scrollTop = s;
}
function closeSheet() {
  sheet.classList.remove('show');
  sback.classList.remove('show');
  if (sheet._close) sheet._close();
}
sback.onclick = closeSheet;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !document.fullscreenElement) {
    if (sheet.classList.contains('show')) closeSheet();
    else if (stack.length > 1) pop();
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-seat]')) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
const CK =
  '<div class="check"><svg viewBox="0 0 24 24" fill="none" stroke="#04140C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.500L19 7.500"/></svg></div>';
const wait = (a, b) => {
  sheet.innerHTML = `<div class="grab"></div><div class="processing"><div class="spinner"></div><h2>${a}</h2><div class="sub">${b}</div></div>`;
};
const done = (a, b, id, l) => {
  sheet.innerHTML = `<div class="grab"></div><div class="success">${CK}<h2>${a}</h2><div class="sub" style="margin-top:6px">${b}</div></div><button class="cta" id="${id}">${l}</button>`;
};
const buzz = (v) => {
  try {
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive))
      navigator.vibrate(v);
  } catch (e) {}
};
function confetti() {
  const c = document.createElement('div');
  c.className = 'confetti';
  const cols = ['#2FD07C', '#FFB04A', '#9B6BFF', '#5B9BFF', '#F4F7F5'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = Math.random() * 0.5 + 's';
    s.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
    c.appendChild(s);
  }
  document.getElementById('screen').appendChild(c);
  setTimeout(() => c.remove(), 3200);
}
function countUp(elm, from, to, ms = 700) {
  const s = performance.now();
  const f = (n) => {
    const k = Math.min(1, (n - s) / ms);
    const e = 1 - Math.pow(1 - k, 3);
    elm.textContent = fm(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
const dt2 = (d) =>
  d.toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'uz-UZ', { day: 'numeric', month: 'short' }).replace('.', '');
const histD = () => new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
