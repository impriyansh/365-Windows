/* ---------- The look of the day ---------- */
let woken = false;
const TRAFFIC =
  '<svg class="bus" viewBox="0 0 120 54"><path d="M4 8a6 6 0 0 1 6-6h98a8 8 0 0 1 8 7l2 34H4z" fill="#ffd65a"/><path d="M12 10h18v14H12zM35 10h18v14H35zM58 10h18v14H58zM82 10h26l1.500 20H82z" fill="#17616b"/><path d="M4 32h113v5H4z" fill="#bd4129"/><circle cx="26" cy="44" r="8" fill="#17323a"/><circle cx="92" cy="44" r="8" fill="#17323a"/><circle cx="26" cy="44" r="3" fill="#d8cbb3"/><circle cx="92" cy="44" r="3" fill="#d8cbb3"/></svg><svg class="bike" viewBox="0 0 60 54"><g fill="none" stroke="#17323a" stroke-width="2.500"><circle cx="13" cy="42" r="9"/><circle cx="46" cy="42" r="9"/><path d="M13 42l10-14h18l5 14M23 28l8 14 10-14M41 28l-2-7h5"/></g><path d="M22 27l6-15 9 4 5 6-2 2-6-4-3 9 2 11h-3l-4-12z" fill="#b84a72"/><circle cx="35" cy="8" r="5" fill="#c98d62"/><path d="M29 7a6 6 0 0 1 12-1z" fill="#ffd65a"/></svg>';
// The sky follows the real clock: morning, day, evening, night.
let mood = '';
function light() {
  const h = new Date().getHours(),
    m = h < 6 || h > 20 ? 'night' : h < 10 ? 'morning' : h < 17 ? 'day' : 'evening';
  if (m !== mood) {
    document.body.dataset.sky = mood = m;
    skyTop();
  }
}
function skyTop() {
  // The strip behind the clock on a phone takes the color of the top of the sky.
  const top =
    page === 'wins' || mood === 'night'
      ? '#0a2c3a'
      : mood === 'morning'
        ? '#2a6283'
        : mood === 'day'
          ? '#14668a'
          : '#17616b';
  document.body.style.backgroundColor = top;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', top);
}
function dress() {
  light();
  skyTop();
  const p = PAINT[S.paint] || PAINT[0],
    r = document.documentElement.style;
  ['--wall', '--shade', '--dark', '--base'].forEach((n, i) => r.setProperty(n, p[i + 1]));
  const b = $('#sound');
  b.setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on');
  b.title = S.sound ? 'Sound is on' : 'Sound is off';
  b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/>${S.sound ? '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>' : '<path d="m17 9.500 5 5m0-5-5 5"/>'}</svg>`;
}
function dayWindow(k) {
  const n = doneOn(k),
    l = level(n),
    s = ['Still dark', 'It is on', 'Getting brighter', 'Full glow'][l];
  return `<div class="mywindow" role="img" aria-label="${s}, ${plural(n, 'thing')} done"><i class="l${l}"></i><span>${s}</span></div>`;
}
