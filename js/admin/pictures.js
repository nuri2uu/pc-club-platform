/* ============ КАРТИНКИ ============ */
const PCOL = {
  p1: '#d8402f',
  p2: '#1f9e5a',
  p3: '#e08a1e',
  p4: '#3d86d6',
  p5: '#b0713a',
  p6: '#a5562f',
  p7: '#d9a520',
  p8: '#c26a2c',
  p9: '#c94433',
  p10: '#5b7cff',
};
const pImg = (p, s = 30) =>
  IMG[p.id]
    ? `<img src="${IMG[p.id]}" alt="" draggable="false">`
    : `<span style="color:var(--mute)">${IC(p.cat === 'Напитки' ? 'bar' : p.cat === 'Услуги' ? 'headset' : 'pot', s)}</span>`;
const zoneImg = (z) => IMG[z === 'vip' ? 'vip' : z === 'boot' ? 'boot' : 'hall_ca'];
const mln = (v) => String(+(v / 1e6).toFixed(1)).replace('.', ',');
const niceStep = (v) => {
  const e = Math.pow(10, Math.floor(Math.log10(v))),
    m = v / e;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
};
const GA = {
    'cs2.exe': 'dunes',
    'dota2.exe': 'arena',
    'VALORANT.exe': 'city',
    'TslGame.exe': 'peaks',
    'FortniteClient.exe': 'space',
    'GTA5.exe': 'road',
    'LeagueClient.exe': 'arena',
    'FC25.exe': 'peaks',
  },
  GIM = {};
if (window.Maydon3D)
  ['peaks', 'dunes', 'city', 'space', 'road', 'arena'].forEach((k) => {
    const i = new Image();
    i.src = window.M3D.art[k];
    GIM[k] = i;
  });
document.addEventListener('pointermove', (e) => {
  const a = e.target.closest && e.target.closest('[data-tip]'),
    T0 = $('#tip');
  if (!a) {
    T0.classList.remove('on');
    return;
  }
  if (T0._a !== a) {
    T0._a = a;
    const [h, ...L] = a.dataset.tip.split('|');
    T0.innerHTML =
      `<b>${h}</b>` +
      L.map((l) => {
        const [k, v] = l.split(';');
        return `<div><span>${k}</span><span>${v}</span></div>`;
      }).join('');
  }
  T0.classList.add('on');
  const w = T0.offsetWidth;
  T0.style.left = Math.min(innerWidth - w - 12, Math.max(12, e.clientX - w / 2)) + 'px';
  T0.style.top = (e.clientY - T0.offsetHeight - 16 < 8 ? e.clientY + 18 : e.clientY - T0.offsetHeight - 16) + 'px';
});
