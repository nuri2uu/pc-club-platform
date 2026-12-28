/* ============ УТИЛИТЫ UI ============ */
const $ = (s) => document.querySelector(s);
function toast(title, text = '', kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = `${IC(kind === 'err' ? 'alert' : kind === 'warn' ? 'bell' : 'check', 22, 2.1)}<div><b>${title}</b><span>${text}</span></div>`;
  $('#toasts').appendChild(el);
  setTimeout(() => {
    el.style.transition = '.3s';
    el.style.opacity = '0';
    el.style.transform = 'translateY(12px)';
    setTimeout(() => el.remove(), 300);
  }, 3800);
}
function modal(title, body, foot) {
  $('#modal').style.width = '';
  $('#modal').innerHTML =
    `<div class="m-h"><h2>${title}</h2><button class="x" data-close-modal aria-label="Закрыть">${IC('x', 20)}</button></div><div class="m-b">${body}</div>${foot ? `<div class="m-f">${foot}</div>` : ''}`;
  $('#mback').classList.add('show');
  const f = $('#modal').querySelector('input,select');
  if (f) f.focus();
}
function closeModal() {
  $('#mback').classList.remove('show');
}
function drawer(title, body) {
  delete $('#drTitle').dataset.tk;
  $('#drTitle').innerHTML = title;
  $('#drBody').innerHTML = body;
  $('#drawer').classList.add('open');
}
function closeDrawer() {
  $('#drawer').classList.remove('open');
  if (SEL && S3) S3.home();
  SEL = null;
  TECH_OPEN = null;
  document.querySelectorAll('.pc.sel,.mt.sel').forEach((e) => e.classList.remove('sel'));
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-modal]')) closeModal();
  if (e.target.closest('[data-close-drawer]')) closeDrawer();
  const tb = e.target.closest('[data-tech]');
  if (tb) openTech(tb.dataset.tech);
  if (e.target === $('#mback')) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeDrawer();
  }
});
function segBind(root, cb) {
  root.querySelectorAll('.seg').forEach((seg) =>
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      seg.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cb && cb(seg.dataset.k, b.dataset.v);
    }),
  );
}
const segVal = (root, k) => {
  const b = root.querySelector(`.seg[data-k="${k}"] button.active`);
  return b ? b.dataset.v : null;
};
const METHODS = ['Наличные', 'Карта', 'Click', 'Payme', 'Uzum'];
const isOnlineMethod = (m) => ['Click', 'Payme', 'Uzum'].includes(m);
function methodSeg(k = 'method', withBalance = false, def = 'Наличные') {
  const arr = (withBalance ? ['Баланс'] : []).concat(METHODS);
  return `<div class="seg" data-k="${k}">${arr
    .map((m, i) => {
      const dis = isOnlineMethod(m) && (!S.online || !S.settings[m.toLowerCase()]);
      return `<button data-v="${m}" class="${m === def ? 'active' : ''}" ${dis ? 'disabled title="Нужен интернет"' : ''}>${m}</button>`;
    })
    .join(
      '',
    )}</div>${!S.online ? '<div class="hint">Без интернета доступны наличные, карта через терминал и баланс клиента.</div>' : ''}`;
}
function addOp(type, amount, method, note) {
  S.ops.push({ id: uid(), t: Date.now(), type, amount, method, note });
  if (!S.online) {
    S.queue++;
    $('#queueN').textContent = S.queue;
  }
  save();
}
function needShift() {
  if (!S.shift.open) {
    toast('Смена закрыта', 'Откройте смену в разделе «Касса и смена»', 'warn');
    return false;
  }
  return true;
}
