/* ---------- What we remember ---------- */
// Money categories sit up here because reading saved data needs them.
const CATS = [
  ['Home', '#bd4129'],
  ['Food', '#e79a3f'],
  ['Getting around', '#1f7a7c'],
  ['Fun', '#e0719a'],
  ['Other', '#7d9298'],
];
// Building colors: wall, wall shadow, dark window, ground floor.
const PAINT = [
  ['Brick', '#bd4129', '#8f2d1b', '#5a1b10', '#6f2114'],
  ['Rose', '#b84a72', '#8c3254', '#54182f', '#6c2440'],
  ['Ocean', '#2a6ba8', '#1c4d7d', '#0f2c4a', '#153c61'],
  ['Forest', '#39774a', '#275636', '#14321e', '#1d452a'],
  ['Plum', '#77509b', '#573873', '#301c43', '#442a5b'],
  ['Honey', '#a3690f', '#7b4d08', '#452a03', '#5c3905'],
];
// What is behind the building. The first one follows the real time of day.
const SCENE = ['City', 'Cherry blossom', 'By the sea', 'Lantern night', 'Snow day'];
const STORE = '365-windows';
// Guess the money sign and the first day of the week from the browser's language. Both can be changed in settings.
const PLACE = (navigator.language || 'en-US').split('-').pop().toUpperCase();
const SIGN =
  {
    GB: '£',
    IN: '₹',
    JP: '¥',
    CN: '¥',
    DE: '€',
    FR: '€',
    ES: '€',
    IT: '€',
    NL: '€',
    IE: '€',
    PT: '€',
    BE: '€',
    AT: '€',
    FI: '€',
    GR: '€',
  }[PLACE] || '$';
const blank = () => ({
  v: 1,
  at: 0,
  met: 0,
  paint: 0,
  scene: 0,
  name: '',
  house: '',
  sound: true,
  settled: false,
  rep: [],
  cur: SIGN,
  monday: !['US', 'EN', 'CA', 'IN', 'JP', 'BR', 'MX'].includes(PLACE),
  days: {},
  dump: [],
  goals: [],
  habits: [],
  wins: [],
  dreams: [],
  money: { budget: 2000, tank: { name: 'Rainy day', goal: 1000 }, log: [] },
});
const read = () => {
  let raw = null;
  try {
    raw = localStorage.getItem(STORE);
  } catch {}
  if (!raw) return null;
  let s = null;
  try {
    s = tidy(JSON.parse(raw));
  } catch {}
  if (!s)
    try {
      localStorage.setItem(STORE + '-unreadable', raw);
    } catch {} // never throw away something we could not read
  return s;
};
let mine = read(),
  S = mine || blank(),
  example = false,
  firstVisit = !mine;

// Checks that saved data has every part we need, so an old or broken backup can't break the page.
function tidy(s) {
  if (!s || typeof s !== 'object' || s.v !== 1) return null;
  const b = blank(),
    list = x => (Array.isArray(x) ? x.filter(o => o && typeof o === 'object') : []);
  const num = (n, d = 0) => (Number.isFinite(+n) ? +n : d);
  const okDay = k => /^\d{4}-\d\d-\d\d$/.test(k);
  const m = s.money || {},
    t = m.tank || {},
    days = {};
  for (const [k, d] of Object.entries(s.days || {}))
    if (okDay(k) && d)
      days[k] = {
        top: [0, 1, 2].map(i => ({ t: String(d.top?.[i]?.t ?? ''), d: !!d.top?.[i]?.d })),
        ev: list(d.ev).map(e => ({
          id: String(e.id || id()),
          t: String(e.t ?? ''),
          h: clamp(num(e.h), 0, 1425),
          len: clamp(num(e.len, 60), 15, 1440),
          d: !!e.d,
          ...(e.rid ? { rid: String(e.rid) } : {}),
        })),
        ...(d.rs && typeof d.rs === 'object' ? { rs: { ...d.rs } } : {}),
        en: d.en == null ? null : clamp(num(d.en), 0, 100),
        hab: d.hab && typeof d.hab === 'object' ? { ...d.hab } : {},
        ...(num(d.w) > 0 ? { w: Math.round(clamp(num(d.w), 1, 30)) } : {}),
        ...(d.sl != null ? { sl: Math.round(clamp(num(d.sl), 0, 12) * 2) / 2 } : {}),
        ...([1, 2, 3, 4, 5].includes(d.mo) ? { mo: d.mo } : {}),
      };
  return {
    v: 1,
    at: num(s.at),
    cur:
      String(s.cur || '$')
        .replace(/[<>&"']/g, '')
        .slice(0, 3) || '$',
    monday: s.monday !== false,
    days,
    met: Math.max(0, num(s.met)),
    paint: PAINT[s.paint] ? +s.paint : 0,
    scene: SCENE[s.scene] ? +s.scene : 0,
    name: String(s.name ?? '').slice(0, 24),
    house: String(s.house ?? '').slice(0, 24),
    settled: !!s.settled,
    rep: list(s.rep)
      .filter(x => okDay(x.from) && ['day', 'work', 'week'].includes(x.k))
      .map(x => ({
        id: String(x.id || id()),
        t: String(x.t ?? ''),
        h: clamp(num(x.h), 0, 1425),
        len: clamp(num(x.len, 60), 15, 1440),
        k: x.k,
        from: x.from,
      })),
    sound: s.sound !== false,
    dump: list(s.dump).map(x => ({ id: String(x.id || id()), t: String(x.t ?? '') })),
    habits: list(s.habits).map(x => ({ id: String(x.id || id()), n: String(x.n ?? '') })),
    wins: list(s.wins)
      .filter(x => okDay(x.d))
      .map(x => ({ id: String(x.id || id()), d: x.d, t: String(x.t ?? '') })),
    dreams: list(s.dreams)
      .slice(0, 24)
      .map(x => ({
        id: String(x.id || id()),
        t: String(x.t ?? '').slice(0, 60),
        d: !!x.d,
        art: Math.round(clamp(num(x.art), 0, 7)),
      })),
    goals: list(s.goals).map(g => ({
      id: String(g.id || id()),
      n: String(g.n ?? ''),
      type: g.type === 'steps' ? 'steps' : 'num',
      from: num(g.from),
      now: num(g.now),
      to: num(g.to, 10),
      unit: String(g.unit ?? '').slice(0, 20),
      why: String(g.why ?? ''),
      help: String(g.help ?? ''),
      act: String(g.act ?? ''),
      feel: ['easy', 'stretch'].includes(g.feel) ? g.feel : '',
      on: okDay(g.on) ? g.on : YEAR + '-01-01',
      by: okDay(g.by) ? g.by : '',
      seen: okDay(g.seen) ? g.seen : '',
      steps: list(g.steps).map(x => ({ id: String(x.id || id()), t: String(x.t ?? ''), d: !!x.d })),
    })),
    money: {
      budget: Math.max(0, num(m.budget, b.money.budget)),
      tank: { name: String(t.name ?? 'Rainy day'), goal: Math.max(1, num(t.goal, 1000)) },
      log: list(m.log)
        .filter(x => okDay(x.d))
        .map(x => ({
          id: String(x.id || id()),
          d: x.d,
          k: ['in', 'out', 'save'].includes(x.k) ? x.k : 'out',
          a: Math.abs(num(x.a)),
          t: String(x.t ?? ''),
          c: CATS[x.c] ? +x.c : 4,
        })),
    },
  };
}
const save0 = () => {
  mine.at = Date.now();
  try {
    localStorage.setItem(STORE, JSON.stringify(mine));
  } catch {}
};
let push = () => {},
  saveFailed = false;
function save() {
  if (example) return;
  S.at = Date.now();
  mine = S;
  try {
    localStorage.setItem(STORE, JSON.stringify(S));
  } catch {
    if (!saveFailed && !cloudOn) {
      saveFailed = true;
      toast('This browser is not letting the page save. Download a backup from settings before you leave.');
    }
  }
  push();
}
let cloudOn = false;

// In the example year we pretend it is June 18, with the real time of day.
const today = () => (example ? '2027-06-18' : key(new Date()));
const minuteNow = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
const emptyDay = () => ({ top: [0, 1, 2].map(() => ({ t: '', d: false })), ev: [], en: null, hab: {} });
const look = k => S.days[k] || emptyDay(); // read a day
const open = k => (S.days[k] ||= emptyDay()); // read a day we are about to change

// Puts repeating plans onto a day the first time that day is opened. "rs" remembers which ones it already got,
// so a single one you delete does not come back.
function comesOn(x, k) {
  const w = date(k).getDay();
  if (k < today() || k < x.from || S.days[k]?.rs?.[x.id]) return false;
  return x.k === 'week' ? w === date(x.from).getDay() : x.k === 'work' ? w > 0 && w < 6 : true;
}
function fillRepeats(k, rules = S.rep) {
  for (const x of rules) {
    if (!comesOn(x, k)) continue;
    const d = open(k);
    (d.rs ||= {})[x.id] = 1;
    d.ev.push({ id: id(), t: x.t, h: x.h, len: x.len, d: false, rid: x.id });
  }
}
// Before a repeating plan changes from some day on, write it onto the days before that, so those stay as they were.
function fillUpTo(rule, end) {
  for (let k = rule.from > today() ? rule.from : today(); k < end; k = shift(k, 1)) fillRepeats(k, [rule]);
}
// Unfinished things from the last week that are not on today's list yet.
function leftovers() {
  const t = today(),
    now = look(t).top.map(x => x.t.trim());
  for (let n = 1; n < 8; n++) {
    const k = shift(t, -n),
      l = (S.days[k]?.top || [])
        .map((x, i) => ({ ...x, i }))
        .filter(x => x.t.trim() && !x.d && !now.includes(x.t.trim()));
    if (S.days[k]?.top.some(x => x.t.trim())) return { k, l };
  }
  return { l: [] };
}
// How bright a window is: one thing done is a dim light, two or three is bright, four or more glows.
function doneOn(k) {
  const d = S.days[k];
  let n = winDays.get(k) || 0;
  if (d)
    n +=
      d.top.filter(x => x.d && x.t.trim()).length +
      d.ev.filter(x => x.d).length +
      Object.values(d.hab).filter(Boolean).length; // a habit you removed later still counts for the days you did it
  return n;
}
const level = n => (n > 3 ? 3 : n > 1 ? 2 : n);
let winDays = new Map();
const countWins = () => {
  winDays = new Map();
  for (const w of S.wins) winDays.set(w.d, (winDays.get(w.d) || 0) + 1);
};
