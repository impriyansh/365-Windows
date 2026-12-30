/* ---------- Goal sums ---------- */
const SMART = [
  ['S', 'Specific', 'What exactly will you do?'],
  ['M', 'Measurable', 'How will you know it is done?'],
  ['A', 'Achievable', 'Does the pace feel doable?'],
  ['R', 'Relevant', 'Why does it matter to you?'],
  ['T', 'Time-bound', 'It has no date yet.'],
];
const IDEAS = [
  {
    chip: 'Read more',
    n: 'Read 12 books',
    type: 'num',
    from: 0,
    to: 12,
    unit: 'books',
    act: 'Read ten pages before bed',
  },
  {
    chip: 'Move more',
    n: 'Walk 300 miles',
    type: 'num',
    from: 0,
    to: 300,
    unit: 'miles',
    act: 'Take a 20 minute walk after lunch',
  },
  {
    chip: 'Save money',
    n: 'Save an emergency fund',
    type: 'num',
    from: 0,
    to: 1000,
    unit: 'dollars',
    act: 'Move the first bit on payday',
  },
  {
    chip: 'Learn a language',
    n: 'Hold a 10 minute chat in Spanish',
    type: 'steps',
    steps:
      'Learn to introduce myself\nLearn 200 common words\nFind someone to talk to\nTalk for 5 minutes\nTalk for 10 minutes',
    act: 'Learn five words',
  },
  {
    chip: 'Take a trip',
    n: 'Take a week away',
    type: 'steps',
    steps: 'Pick the place\nSet the budget\nAsk for the days off\nBook the travel\nGo',
    act: 'List three places',
  },
];
const short = n => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
const lower = t => (/^(I|I'\w+)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const due = g => g.by || YEAR + '-12-31';
const pct = g =>
  clamp(
    g.type === 'steps'
      ? g.steps.filter(x => x.d).length / (g.steps.length || 1)
      : g.to === g.from
        ? 0
        : (g.now - g.from) / (g.to - g.from),
    0,
    1,
  );
const says = g =>
  g.type === 'steps'
    ? `${g.steps.filter(x => x.d).length} of ${plural(g.steps.length, 'step')}`
    : `${short(g.now)} of ${short(g.to)}${g.unit ? ' ' + esc(g.unit) : ''}`;
// When a target changes from 12 to 9, "Read 12 books" becomes "Read 9 books" too.
const retarget = (g, to) => {
  let done = false;
  if (g.to !== '' && to !== '' && g.to !== to)
    g.n = g.n.replace(NUM, x => {
      if (done || numOf(x) !== +g.to) return x;
      done = true;
      if (/^\d+,\d{1,2}$/.test(x)) return String(to).replace('.', ',');
      return x.includes(',') ? to.toLocaleString('en-US') : String(to);
    });
  g.to = to;
};
const spent = g => clamp(daysTo(g.on, today()) / Math.max(1, daysTo(g.on, due(g))), 0, 1); // how much of the time has gone, 0 to 1
// Which of the five SMART parts a goal has.
const has = (g, i) =>
  [
    g.n.trim().length > 2,
    g.type === 'steps' ? g.steps.length > 0 : g.to !== g.from,
    g.feel !== 'much' && !!(g.feel || (g.help || '').trim()),
    !!g.why.trim(),
    !!g.by,
  ][i];
// Says the pace in the unit that is easiest to picture: a day, a week or a month.
function pace(g) {
  const days = Math.max(1, daysTo(today() > g.on ? today() : g.on, due(g))),
    steps = g.type === 'steps';
  const left = steps ? g.steps.filter(x => !x.d).length : Math.abs(g.to - g.now),
    u = steps ? (left === 1 ? ' step' : ' steps') : g.unit ? ' ' + g.unit : '';
  const num1 = n => (n >= 10 ? Math.round(n).toLocaleString() : String(Math.round(n * 10) / 10)),
    day = left / days;
  const say = n => num1(n) + (num1(n) === '1' && /[^s]s$/.test(u) ? u.slice(0, -1) : u); // 1 book, 2 books
  if (day >= 1) return `About ${say(day)} a day`;
  if (day * 7 >= 1) return `About ${say(day * 7)} a week`;
  if (days > 45 && day * 30.4 >= 1) return `About ${say(day * 30.4)} a month`;
  return `${say(left)} in ${days < 45 ? plural(days, 'day') : plural(Math.round(days / 30.4), 'month')}`;
}
// Splits the time into steps: months for long goals, weeks for short ones.
function stairs(g) {
  const end = due(g),
    total = Math.max(1, daysTo(g.on, end)),
    out = [],
    add = (d, l) => out.push({ d, l, f: clamp(daysTo(g.on, d) / total, 0, 1) });
  if (total <= 70) {
    for (let k = shift(g.on, 7); k < end; k = shift(k, 7)) add(k, MON[date(k).getMonth()] + ' ' + date(k).getDate());
    if (out.length && daysTo(out.at(-1).d, end) < 4) out.pop();
    add(end, MON[date(end).getMonth()] + ' ' + date(end).getDate());
  } else {
    const s = date(g.on);
    let y = s.getFullYear(),
      m = s.getMonth() + (s.getDate() > 20 ? 1 : 0);
    const every = total > 500 ? 3 : 1;
    for (;;) {
      const k = key(new Date(y, m + every, 0));
      if (k >= end) break;
      add(k, MON[date(k).getMonth()]);
      m += every;
    }
    if (out.length && daysTo(out.at(-1).d, end) < 8) out.pop();
    add(end, MON[date(end).getMonth()]);
  }
  return out;
}
