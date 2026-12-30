/* ---------- Small rewards ---------- */
let audio;
function note(hz, long = 0.5, wait = 0) {
  if (!S.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + wait;
    for (const [m, v] of [
      [1, 0.09],
      [2, 0.025],
      [3, 0.01],
    ]) {
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = hz * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + long + 0.05);
    }
  } catch {}
}
const TUNE = [392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5];
const chime = n => {
  for (let i = 0; i < n; i++) note(TUNE[(i * 2) % 8] * (i > 3 ? 2 : 1), 0.7, i * 0.09);
};
// Little lit windows pop out of the thing you just finished.
function party(from, size, quiet) {
  if (!quiet) size > 2 ? chime(5) : note(523.25);
  if (calm || !from?.getBoundingClientRect) return;
  const r = from.getBoundingClientRect(),
    n = size > 2 ? 34 : 6 + size * 5;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    e.className = 'bit';
    e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${['#ffd65a', '#fff0b3', '#ff7f5c', '#58c6b4'][i % 4]}`;
    document.body.append(e);
    const a = Math.random() * 6.3,
      d = (size > 2 ? 90 : 40) + Math.random() * 40 * size;
    e.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)' },
        {
          transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 30}px) rotate(${a * 90}deg) scale(1)`,
          opacity: 1,
          offset: 0.5,
        },
        {
          transform: `translate(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d + 50}px) rotate(${a * 200}deg) scale(.2)`,
          opacity: 0,
        },
      ],
      { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' },
    ).onfinish = () => e.remove();
  }
}
// Each thing finished in a day plays the next note up, so a good day makes a tune.
function reward(from, k) {
  countWins();
  const n = doneOn(k);
  note(TUNE[clamp(n - 1, 0, 7)]);
  if (n === 4) chime(4);
  party(from, n === 4 ? 3 : 1, true);
  if (n === 1 && k.startsWith(YEAR)) toast('That window is on.');
}
