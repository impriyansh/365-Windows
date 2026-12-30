/* ---------- The daily check-in: water, sleep and mood ---------- */
const GLASSES = 8;
const FEEL = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
let poured = null; // how full the glass was a moment ago, so the water can move from there
const FACE = [
  ['#9db4d6', 'M20 44q12-11 24 0', 0],
  ['#b6c6dd', 'M21 42q11-6 22 0', 0],
  ['#f3d98b', 'M21 41h22', 0],
  ['#ffd65a', 'M20 38q12 11 24 0', 0],
  ['#ff9f6b', 'M18 36h28q-3 15-14 15T18 36z', 1],
];
const face = i =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="${FACE[i][0]}"/><circle cx="23" cy="26" r="3.500" fill="#17323a"/><circle cx="41" cy="26" r="3.500" fill="#17323a"/><path d="${FACE[i][1]}" fill="${FACE[i][2] ? '#7c2a1b' : 'none'}" stroke="#17323a" stroke-width="${FACE[i][2] ? 0 : 3}" stroke-linecap="round"/></svg>`;
const drop = n => 92 - Math.min(n / GLASSES, 1) * 74; // how far down the water starts
function glass(n) {
  const from = poured ?? n;
  poured = null;
  return `<svg class="glass" viewBox="0 0 100 110" aria-hidden="true"><defs><clipPath id="cup"><path d="M17 8h66l-8 92a5 5 0 0 1-5 4H30a5 5 0 0 1-5-4z"/></clipPath></defs><path d="M17 8h66l-8 92a5 5 0 0 1-5 4H30a5 5 0 0 1-5-4z" fill="#eaf6fb"/><g clip-path="url(#cup)"><g class="water" style="--from:${drop(from)}px;--to:${drop(n)}px"><path d="M-60 6q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0v120H-60z" fill="#5bb6dd"/><path d="M-45 11q15-9 30 0t30 0 30 0 30 0 30 0 30 0v120H-45z" fill="#3d9bc9"/></g></g><path d="M15 6h70l-8 95a6 6 0 0 1-6 5H29a6 6 0 0 1-6-5z" fill="none" stroke="#8fb9c9" stroke-width="3"/><path d="M28 22l5 62" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`;
}
// The moon travels along a half circle: 0 hours on the left, 12 on the right.
const moonAt = h => {
  const a = Math.PI * (1 - h / 12);
  return [100 + Math.cos(a) * 80, 96 - Math.sin(a) * 80];
};
const hours = h => (h == null ? 'Drag the moon' : `${Math.floor(h)} h${h % 1 ? ' 30 min' : ''}`);
const sleepWord = h =>
  h == null
    ? 'How long did you sleep?'
    : h < 5
      ? 'Short night. Go gently today.'
      : h < 7
        ? 'Not bad.'
        : h <= 9.5
          ? 'A proper night.'
          : 'A long one.';
// Seven little bars for the last week.
const lastWeek = (k, get, most, color) =>
  `<div class="bars" aria-hidden="true">${[6, 5, 4, 3, 2, 1, 0]
    .map(n => {
      const d = shift(k, -n),
        v = get(look(d));
      return `<span><i style="height:${v ? Math.max(8, Math.min(v / most, 1) * 100) : 0}%;background:${color}"></i>${DAY[date(d).getDay()][0]}</span>`;
    })
    .join('')}</div>`;
function checkIn(k) {
  const d = look(k),
    w = d.w || 0,
    [x, y] = moonAt(d.sl ?? 7);
  return `<section class="checkin" aria-label="Check in"><div class="card drink"><h2>Water</h2><div class="pour">${glass(w)}<div><div class="num">${w}</div><p>of ${GLASSES} glasses</p></div></div><div class="row"><button class="round less" data-act="sip" data-k="sip" ${w ? '' : 'disabled'} aria-label="One glass less"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button><button class="go grow" data-act="pour" data-k="pour">Pour a glass</button></div>${lastWeek(k, d => d.w, GLASSES, '#3d9bc9')}</div>
  <div class="card night-in"><h2>Sleep</h2><div class="arc"><svg viewBox="0 0 200 118" aria-hidden="true"><path d="M20 96a80 80 0 0 1 160 0" fill="none" stroke="#ffffff40" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><g id="moon" class="${d.sl == null ? 'unset' : ''}" transform="translate(${x} ${y})"><circle r="15" fill="#ffe9a8"/><circle cx="-5" cy="-3" r="3.500" fill="#e9cd7d"/><circle cx="5" cy="5" r="2.500" fill="#e9cd7d"/></g></svg><b id="slept">${hours(d.sl)}</b><i class="grab" style="left:${x / 2}%;top:${y / 1.18}%"></i><input type="range" min="0" max="12" step="0.5" value="${d.sl ?? 7}" data-set="sleep" data-k="sleep" aria-label="Hours of sleep"></div><p id="sleepWord">${sleepWord(d.sl)}</p>${lastWeek(k, d => d.sl, 10, '#ffe08a')}</div>
  <div class="card"><h2>Mood</h2><div class="faces">${FEEL.map((f, i) => `<button data-act="feel" data-n="${i + 1}" data-k="feel${i}" aria-pressed="${d.mo === i + 1}">${face(i)}<small>${f}</small></button>`).join('')}</div><p class="soft">${d.mo ? ['Be kind to yourself today.', 'Small steps count.', 'Steady is good.', 'Nice. Keep it going.', 'Look at you!'][d.mo - 1] : 'How does today feel?'}</p>${lastWeek(k, d => d.mo, 5, '#ff9f6b')}</div></section>`;
}
// The moon and the words follow your finger, before anything is saved.
function putMoon(h) {
  const [x, y] = moonAt(h);
  Object.assign($('.grab').style, { left: x / 2 + '%', top: y / 1.18 + '%' });
  $('#moon').setAttribute('transform', `translate(${moonAt(h).join(' ')})`);
  $('#moon').classList.remove('unset');
  $('#slept').textContent = hours(h);
  $('#sleepWord').textContent = sleepWord(h);
}
document.addEventListener('input', e => {
  if (e.target.dataset?.set === 'sleep') putMoon(+e.target.value);
});
// Dragging the moon itself. The slider underneath is only for keyboards and screen readers,
// because an iPhone moves a slider only by its own knob, and that is not where the moon is.
let night = null;
const hoursAtX = x => {
  const r = $('.arc svg').getBoundingClientRect(),
    c = clamp((((x - r.left) / r.width) * 200 - 100) / 80, -1, 1);
  return Math.round((1 - Math.acos(c) / Math.PI) * 24) / 2;
};
document.addEventListener('pointerdown', e => {
  const arc = e.target.closest?.('.arc');
  if (!arc || e.button || !e.isPrimary) return;
  const h = +arc.querySelector('input').value,
    held = e.target.matches('.grab'),
    r = e.target.getBoundingClientRect();
  // Held by its edge, the moon should not jump under the finger.
  night = { id: e.pointerId, h: held ? h : hoursAtX(e.clientX), off: held ? r.left + r.width / 2 - e.clientX : 0 };
  arc.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (night?.id !== e.pointerId) return;
  night.h = hoursAtX(e.clientX + night.off);
  putMoon(night.h);
});
document.addEventListener('pointerup', e => {
  if (night?.id !== e.pointerId) return;
  open(viewDay).sl = night.h;
  night = null;
  change();
});
// The finger turned out to be scrolling the page.
document.addEventListener('pointercancel', e => {
  if (night?.id !== e.pointerId) return;
  night = null;
  render();
});
