/* localStorage with an in-memory fallback for private windows */
var STORE = (function () {
  try {
    var s = window.localStorage,
      k = '__t' + Math.random();
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch (e) {
    var m = {};
    return {
      getItem: function (k) {
        return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null;
      },
      setItem: function (k, v) {
        m[k] = String(v);
      },
      removeItem: function (k) {
        delete m[k];
      },
      clear: function () {
        m = {};
      },
    };
  }
})();
