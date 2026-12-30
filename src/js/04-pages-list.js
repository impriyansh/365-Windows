/* ---------- Where we are ---------- */
const PAGES = {
  building: ['Home', '<path d="M5 21V4h14v17M3 21h18M9 8h1m4 0h1M9 12h1m4 0h1M10 21v-4h4v4"/>'],
  today: ['Today', '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4m8-4v4"/>'],
  goals: ['Goals', '<path d="M3 20h5v-5h5v-5h5V5h3"/>'],
  dreams: [
    'Dreams',
    '<rect x="3" y="4" width="18" height="15" rx="1.500"/><path d="m3 15 5-5 4 4 3-3 6 5"/><circle cx="15.500" cy="8.500" r="1.200"/>',
  ],
  habits: [
    'Habits',
    '<path d="M9 18h6m-5 3h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1-.8 1.700H9.300c0-.7-.2-1.200-.8-1.700z"/>',
  ],
  money: ['Money', '<path d="M5 9h14v8H5zM4 9l8-5 8 5M7 17l-1 4m11-4 1 4"/>'],
  wins: [
    'Wins',
    '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',
  ],
};
let page = 'building',
  viewDay = today(),
  viewMonth = 0,
  habitWeek = null,
  goalId = null,
  pickedKind = 'out',
  pickedCat = 1,
  newWin = null,
  hoursAt = null;
const setMonth = () => {
  const d = date(today());
  viewMonth = d.getFullYear() * 12 + d.getMonth();
};
setMonth();

function render() {
  countWins();
  const keep = document.activeElement?.dataset?.k,
    at = document.activeElement?.selectionStart,
    hrs = $('.hours');
  if (hrs) hoursAt = hrs.scrollTop;
  // Text that is typed but not added yet, so a redraw does not lose it.
  const typed = [...document.querySelectorAll('#main [data-k]:not([data-set])')].filter(e => e.value);
  behind = false;
  $('#nav').innerHTML = Object.entries(PAGES)
    .map(
      ([k, p]) =>
        `<a href="#${k}" ${k === page ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${p[1]}</svg>${p[0]}</a>`,
    )
    .join('');
  $('#example').hidden = !example;
  document.body.dataset.page = page;
  dress();
  $('#main').innerHTML = DRAW[page]();
  if ($('.hours'))
    $('.hours').scrollTop =
      hoursAt ?? ((viewDay === today() ? Math.floor(clamp(minuteNow() - 60, 0, 1440) / 60) * 60 : 420) / 60) * 52;
  for (const old of typed) {
    const e = $(`#main [data-k="${CSS.escape(old.dataset.k)}"]`);
    if (e && !e.value) e.value = old.value;
  }
  drawTimer();
  if (page === 'building' && $('#intro').hidden) woken = true;
  if (keep) {
    const e = $(`[data-k="${CSS.escape(keep)}"]`);
    e?.focus({ preventScroll: true });
    if (at != null)
      try {
        e.setSelectionRange(at, at);
      } catch {}
  }
}
// A redraw waits until the mouse button is up. Otherwise it could swallow the click that caused it.
let pressing = false,
  waiting = false,
  behind = false; // the page shows old things, but someone is typing, so the redraw comes a little later
addEventListener('pointerdown', () => (pressing = true), true);
for (const e of ['pointerup', 'pointercancel'])
  addEventListener(
    e,
    () =>
      setTimeout(() => {
        pressing = false;
        if (waiting) {
          waiting = false;
          render();
        }
      }),
    true,
  );
const redraw = () =>
  setTimeout(() => {
    if (pressing) waiting = true;
    else render();
  });
const catchUp = () => {
  if (busy()) behind = true;
  else redraw();
};
const change = () => {
  greet();
  save();
  redraw();
};

function route() {
  const p = location.hash.slice(1);
  page = PAGES[p] ? p : 'building';
  hoursAt = null;
  render();
  scrollTo(0, 0);
}
const go = p => {
  if (location.hash === '#' + p) route();
  else location.hash = p;
};
