// Small helpers shared by many pages.

// Change the currency here once and every price in the site follows.
const CURRENCY = 'EGP';

// 1200 -> "EGP 1,200"
const formatPrice = function (amount) {
  return `${CURRENCY} ${Number(amount).toLocaleString('en-US')}`;
};

// Returns a version of fn that waits until the user stops for `delay` ms.
// Used for the search box, so typing "thermometer" sends 1 request, not 11.
const debounce = function (fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
