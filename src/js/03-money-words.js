/* ---------- Money words ---------- */
const cash = n =>
  (n < 0 ? '-' : '') +
  S.cur +
  Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const sum = (list, f) => Math.round(list.reduce((a, x) => a + f(x), 0) * 100) / 100;
const saved = () =>
  sum(
    S.money.log.filter(x => x.k === 'save'),
    x => x.a,
  );
