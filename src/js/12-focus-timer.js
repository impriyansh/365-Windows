/* ---------- Focus timer, shown as an elevator going down ---------- */
const T = { len: 1500, left: 1500, end: 0 };
try {
  const t = JSON.parse(sessionStorage.getItem('365-timer'));
  if (t && t.len > 0 && t.left >= 0) Object.assign(T, { len: +t.len, left: +t.left, end: +t.end || 0 });
} catch {}
const keepTimer = () => {
  try {
    sessionStorage.setItem('365-timer', JSON.stringify(T));
  } catch {}
};
function drawTimer() {
  const s = T.end ? Math.max(0, Math.ceil((T.end - Date.now()) / 1000)) : Math.ceil(T.left),
    txt = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (T.end && s === 0) {
    T.end = 0;
    T.left = T.len;
    keepTimer();
    toast('Ground floor. Step out and stretch.');
    chime(4);
  }
  const mini = $('#miniTimer');
  mini.hidden = !T.end || page === 'today';
  mini.textContent = txt;
  if (!$('#clock')) return;
  const y = (1 - s / T.len) * 152;
  $('#clock').textContent = txt;
  $('#cab').style.top = y + 'px';
  $('#rope').style.height = y + 'px';
  $('#timerGo').textContent = T.end ? 'Pause' : T.left < T.len ? 'Carry on' : 'Start';
}
let lastDay = today();
setInterval(() => {
  drawTimer();
  light();
  const n = $('.nowline');
  if (n) n.style.top = (minuteNow() / 60) * 52 + 'px';
  if (busy() || pressing) return;
  // Midnight passed. While someone is typing the page stays on the old day, so the words land where they were typed.
  if (today() !== lastDay) {
    const d = date(lastDay);
    if (viewDay === lastDay) viewDay = today();
    if (viewMonth === d.getFullYear() * 12 + d.getMonth()) setMonth();
    lastDay = today();
    habitWeek = null;
    render();
  } else if (behind) render();
}, 500);
