const NIC = {
  hall: 'hall',
  pcs: 'monitor',
  cash: 'wallet',
  bar: 'bar',
  clients: 'people',
  book: 'cal',
  tariff: 'tag',
  report: 'chart',
  settings: 'gear',
};
document.getElementById('clubImg').src = IMG.hall_ca;
document.getElementById('searchBox').insertAdjacentHTML('afterbegin', IC('search', 19));
document.getElementById('offIc').innerHTML = IC('wifi', 26);
document.querySelector('[data-close-drawer]').innerHTML = IC('x', 20);
