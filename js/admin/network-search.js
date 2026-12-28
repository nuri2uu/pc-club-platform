/* ============ СЕТЬ, ЯЗЫК, ПОИСК ============ */
function toggleNet() {
  S.online = !S.online;
  if (S.online) {
    const n = S.queue;
    S.queue = 0;
    save();
    toast(
      'Интернет вернулся',
      n ? `Отправлено в облако операций: ${n}. Чеки ушли в ГНК` : 'Все данные синхронизированы',
    );
  } else {
    save();
    toast('Интернет пропал', 'Клуб продолжает работать от локального сервера', 'warn');
  }
  render();
}
$('#netBtn').onclick = toggleNet;
document.querySelectorAll('.lang button').forEach(
  (b) =>
    (b.onclick = () => {
      LANG = b.dataset.lang;
      STORE.setItem('maydon_lang', LANG);
      render();
      toast(LANG === 'uz' ? 'Til: O‘zbekcha' : 'Язык: русский', '');
    }),
);
$('#gsearch').addEventListener('input', () => {
  if (S.view === 'hall') vHall();
  else if (S.view === 'clients') vClients();
  else if (S.view === 'pcs') {
    if (PCTAB !== 'mon') {
      PCTAB = 'mon';
      vPcs();
    } else renderPcsBody();
  } else {
    const q = $('#gsearch').value.trim();
    if (q.length > 1) {
      go('hall');
    }
  }
});
$('#resetDemo').onclick = (e) => {
  e.preventDefault();
  STORE.removeItem('maydon_admin');
  S = seed();
  drop3D();
  CART = {};
  SELPC.clear();
  MAPEDIT = false;
  PCTAB = 'mon';
  PCF = 'all';
  closeDrawer();
  render();
  toast('Демо сброшено', '');
};
