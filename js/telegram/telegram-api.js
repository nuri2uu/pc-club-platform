/* ================= TELEGRAM ================= */
const tg = window.Telegram && window.Telegram.WebApp;
const IN_TG = !!(tg && tg.initData);
const $ = (s) => document.querySelector(s);
const LS = 'maydon_tg_v1';
let ST = JSON.parse(STORE.getItem(LS) || 'null') || {
  bal: 85000,
  bonus: 3200,
  bk: [],
  chat: null,
  lang: null,
  theme: 'dark',
  write: null,
};
const save = () => STORE.setItem(LS, JSON.stringify(ST));
const tgUser = (IN_TG && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
let LANG = ST.lang || (tgUser && tgUser.language_code === 'uz' ? 'uz' : 'ru');
const T = (ru, uz) => (LANG === 'uz' ? uz : ru);
const NAME = tgUser ? tgUser.first_name : 'Jasur';
// Название бота и ссылка: заменить, когда выберем название
const BOT_NAME = () => T('Бронь ПК', 'Joy bron');
const BOT_URL = 'https://t.me/your_bot';

function applyTheme(p, scheme) {
  document.body.classList.toggle('light', scheme === 'light');
  if (!p) return;
  const r = document.documentElement.style,
    m = {
      bg_color: '--bg',
      secondary_bg_color: '--sbg',
      section_bg_color: '--sec',
      text_color: '--text',
      hint_color: '--hint',
      link_color: '--link',
      section_separator_color: '--sep',
      destructive_text_color: '--destr',
    };
  Object.entries(m).forEach(([k, v]) => {
    if (p[k]) r.setProperty(v, p[k]);
  });
}
const TG = {
  _main: null,
  _back: null,
  init() {
    if (!IN_TG) return;
    document.body.classList.add('intg');
    tg.ready();
    tg.expand();
    try {
      if (tg.isVersionAtLeast('7.7')) tg.disableVerticalSwipes();
    } catch (e) {}
    applyTheme(tg.themeParams, tg.colorScheme);
    tg.onEvent('themeChanged', () => applyTheme(tg.themeParams, tg.colorScheme));
    try {
      tg.setHeaderColor('bg_color');
      tg.setBackgroundColor('secondary_bg_color');
      if (tg.isVersionAtLeast('7.10')) tg.setBottomBarColor('secondary_bg_color');
    } catch (e) {}
    tg.MainButton.onClick(() => TG._main && TG._main());
    tg.BackButton.onClick(() => TG._back && TG._back());
  },
  main(text, cb, o = {}) {
    TG._main = cb;
    const b = $('#mbtn');
    if (IN_TG) {
      if (o.progress) {
        tg.MainButton.showProgress(false);
        return;
      }
      if (!text || !text.trim()) {
        tg.MainButton.hide();
        return;
      }
      tg.MainButton.setParams({
        text,
        color: o.disabled ? '#3a4652' : '#2FD07C',
        text_color: o.disabled ? '#9aa7b2' : '#04140C',
        is_active: !o.disabled,
        is_visible: true,
        has_shine_effect: !!o.shine,
      });
      tg.MainButton.hideProgress();
      return;
    }
    if (!text) {
      b.classList.remove('show');
      return;
    }
    b.classList.add('show');
    b.classList.toggle('shine', !!o.shine);
    b.disabled = !!o.disabled;
    b.innerHTML = o.progress ? '<span class="spin"></span>' : text;
  },
  back(show, cb) {
    TG._back = cb;
    if (IN_TG) {
      show ? tg.BackButton.show() : tg.BackButton.hide();
      return;
    }
    const l = $('#hL');
    l.innerHTML = show ? IC('back', 22, 2) + T('Назад', 'Orqaga') : IC('x', 20, 2) + T('Закрыть', 'Yopish');
  },
  hap(k) {
    if (IN_TG && tg.HapticFeedback) {
      if (['success', 'error', 'warning'].includes(k)) tg.HapticFeedback.notificationOccurred(k);
      else if (k === 'sel') tg.HapticFeedback.selectionChanged();
      else tg.HapticFeedback.impactOccurred(k || 'light');
    } else if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
      navigator.vibrate(k === 'success' ? [12, 40, 12] : 8);
    }
  },
  popup(title, message, buttons) {
    return new Promise((res) => {
      if (IN_TG) {
        tg.showPopup(
          { title, message, buttons: buttons.map((b) => ({ id: b.id, type: b.type || 'default', text: b.text })) },
          (id) => res(id),
        );
        return;
      }
      $('#popup').innerHTML =
        `<div class="pb"><b>${title}</b><p>${message}</p></div><div class="pf">${buttons.map((b) => `<button data-id="${b.id}" class="${b.type === 'destructive' ? 'd' : ''}">${b.text}</button>`).join('')}</div>`;
      $('#pback').classList.add('show');
      $('#popup')
        .querySelectorAll('button')
        .forEach(
          (x) =>
            (x.onclick = () => {
              $('#pback').classList.remove('show');
              res(x.dataset.id);
            }),
        );
    });
  },
  requestWrite() {
    if (ST.write != null) return Promise.resolve(ST.write);
    if (IN_TG && tg.isVersionAtLeast('6.9'))
      return new Promise((res) =>
        tg.requestWriteAccess((ok) => {
          ST.write = !!ok;
          save();
          res(!!ok);
        }),
      );
    return TG.popup(
      T('Разрешить сообщения', 'Xabarlarga ruxsat'),
      T(
        'Бот хочет присылать вам билет и напоминание перед началом брони в этот чат.',
        'Bot chipta va bron boshlanishidan oldin eslatmani shu chatga yuborishni xohlaydi.',
      ),
      [
        { id: 'no', text: T('Не сейчас', 'Hozir emas') },
        { id: 'ok', text: T('Разрешить', 'Ruxsat berish') },
      ],
    ).then((id) => {
      ST.write = id === 'ok';
      save();
      return ST.write;
    });
  },
  share(text) {
    const url = BOT_URL + '?start=ref_' + (tgUser ? tgUser.id : 'demo');
    if (IN_TG) {
      tg.openTelegramLink(
        'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text),
      );
      return;
    }
    toast(T('Откроется выбор чата в Telegram', 'Telegramda chat tanlash ochiladi'));
  },
  link(url) {
    if (IN_TG) tg.openLink(url);
    else window.open(url, '_blank', 'noopener');
  },
  close() {
    if (IN_TG) {
      tg.close();
      return;
    }
    closeMini();
  },
};
