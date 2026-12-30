/* ---------- Small helpers ---------- */
const $ = q => document.querySelector(q);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const id = () => Math.random().toString(36).slice(2, 9);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const YEAR = 2027;
// Some browsers block saving. Then we only remember these small notes until the page closes.
const notes = {};
const recall = k => {
  try {
    return localStorage.getItem(k) || notes[k] || '';
  } catch {
    return notes[k] || '';
  }
};
const remember = (k, v) => {
  notes[k] = v;
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Dates are kept as plain text like 2027-03-04, always in the person's own time zone.
const key = d =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const date = k => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const shift = (k, n) => {
  const d = date(k);
  d.setDate(d.getDate() + n);
  return key(d);
};
const monthDays = (y, m) => new Date(y, m + 1, 0).getDate();
const nice = k => {
  const d = date(k);
  return DAY[d.getDay()].slice(0, 3) + ', ' + MON[d.getMonth()] + ' ' + d.getDate();
};
const clock = m => {
  const h = Math.floor(m / 60) % 24,
    n = m % 60;
  return (h % 12 || 12) + (n ? ':' + String(n).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM');
};
const plural = (n, w) => n.toLocaleString() + ' ' + w + (n === 1 ? '' : 's');
const daysTo = (a, b) => Math.round((date(b) - date(a)) / 864e5);
