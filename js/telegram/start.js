/* ================= СТАРТ ================= */
TG.init();
const MQ = matchMedia('(prefers-color-scheme: light)');
setTheme(IN_TG ? tg.colorScheme || 'dark' : MQ.matches ? 'light' : 'dark');
if (!IN_TG && MQ.addEventListener) MQ.addEventListener('change', (e) => setTheme(e.matches ? 'light' : 'dark'));
if (IN_TG) applyTheme(tg.themeParams, tg.colorScheme);
setLang(LANG);
if (IN_TG) {
  const sp = tg.initDataUnsafe && tg.initDataUnsafe.start_param;
  go('home', {}, true);
  if (sp && sp.startsWith('club_') && clubBy(sp.slice(5))) go('club', { id: sp.slice(5) });
} else {
  renderChat();
  setTimeout(() => {
    if (!$('#mini').classList.contains('open')) openMini();
  }, 1400);
}
