/* ---------- Add anything: understands days, times, money and wins ---------- */
function understand(text) {
  let t = ' ' + text.trim() + ' ',
    m;
  if (!text.trim()) return null;
  if ((m = t.match(/^\s*win:?\s+(.+?)\s*$/i))) return { kind: 'win', t: m[1] };
  if ((m = t.match(/^\s*(?:[$€£₹¥]\s?)(\d[\d,]*(?:\.\d{1,2})?)\s+(.*?)\s*$/))) {
    const a = +(/^\d+,\d{1,2}$/.test(m[1]) ? m[1].replace(',', '.') : m[1].replace(/,/g, '')); // 12,50 is twelve and a half
    if (a > 0) return { kind: 'money', a, t: m[2] };
  }
  const now = today();
  let d = null,
    h = null,
    unsure = false; // no AM or PM was given
  const take = re => {
    const x = t.match(re);
    if (x) t = t.replace(x[0], ' ');
    return x;
  };
  if ((m = take(/\s(?:at\s+)?(\d{1,2})(?::([0-5]\d))?\s?([ap])\.?m\.?(?=\s)/i))) {
    if (+m[1] >= 1 && +m[1] <= 12) h = ((+m[1] % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0)) * 60 + +(m[2] || 0);
  } else if ((m = take(/\s(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/) || take(/\sat\s+([01]?\d|2[0-3])()(?=\s)/i))) {
    unsure = m[1][0] !== '0' && +m[1] < 12;
    h = (unsure && +m[1] < 8 ? +m[1] + 12 : +m[1]) * 60 + +m[2]; // 2:30 is most likely the afternoon
  } else if (take(/\s(?:at\s+)?noon(?=\s)/i)) h = 720;
  const mon =
    '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
  const on = (mo, dd) => {
    let y = date(now).getFullYear();
    if (dd < 1 || dd > monthDays(y, mo)) return null;
    let k = key(new Date(y, mo, dd));
    if (k < now) k = key(new Date(y + 1, mo, dd));
    return k;
  };
  if (take(/\stonight(?=\s)/i)) {
    d = now;
    if (unsure && h < 720) h += 720;
  } else if (take(/\stoday(?=\s)/i)) d = now;
  else if (take(/\s(?:tomorrow|tmrw|tmr)(?=\s)/i)) d = shift(now, 1);
  else if ((m = take(new RegExp('\\s(?:on\\s+)?' + mon + '\\s+(\\d{1,2})(?:st|nd|rd|th)?(?=\\s)', 'i'))))
    d = on(
      MON.findIndex(x => x.toLowerCase() === m[1].slice(0, 3).toLowerCase()),
      +m[2],
    );
  else if ((m = take(new RegExp('\\s(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+' + mon + '(?=\\s)', 'i'))))
    d = on(
      MON.findIndex(x => x.toLowerCase() === m[2].slice(0, 3).toLowerCase()),
      +m[1],
    );
  else if (
    (m = take(/\s(?:on\s+)?(next\s+)?(sun|mon|tue|wed|thu|fri|sat)(?:day|s|sday|nesday|rs|rsday|r|urday)?(?=\s)/i))
  ) {
    const w = DAY.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase());
    d = shift(now, (w - date(now).getDay() + 7) % 7 || 7);
    if (m[1] && daysTo(now, d) < 7 && date(d).getDay() > date(now).getDay()) d = shift(d, 7);
  }
  t = t.replace(/\s+/g, ' ').trim();
  if ((d === null && h === null) || !t) return { kind: 'dump', t: text.trim() };
  if (d === null) d = h <= minuteNow() ? shift(now, 1) : now;
  return h === null ? { kind: 'top', d, t } : { kind: 'event', d, h, t };
}
const hint = r =>
  ({
    win: r => `A star: ${r.t}`,
    money: r => `Spent ${cash(r.a)}${r.t ? ' on ' + r.t : ''}`,
    dump: () => 'Goes to Clear your head. Add a day or time to plan it.',
    top: r => `${nice(r.d)}: ${r.t}`,
    event: r => `${nice(r.d)} at ${clock(r.h)}: ${r.t}`,
  })[r.kind](r);
function quickAdd(r) {
  const w = r.t.toLowerCase();
  if (r.kind === 'win') {
    S.wins.push({ id: id(), d: today(), t: r.t });
    toast('Your win is in the sky.');
  }
  if (r.kind === 'money') {
    const c = /\b(rent|mortgage|electric\w*|water|internet|gas bill)\b/.test(w)
      ? 0
      : /\b(lunch|dinner|breakfast|coffee|grocer\w*|food|pizza|snacks?)\b/.test(w)
        ? 1
        : /\b(uber|lyft|taxi|train|bus|fuel|gas|parking|flights?)\b/.test(w)
          ? 2
          : /\b(movies?|games?|concert|drinks|books?)\b/.test(w)
            ? 3
            : 4;
    S.money.log.push({ id: id(), d: today(), k: 'out', a: r.a, t: r.t, c });
    toast(`Wrote down ${cash(r.a)} under ${CATS[c][0]}.`);
  }
  if (r.kind === 'dump') {
    S.dump.push({ id: id(), t: r.t });
    toast('Saved in Clear your head.');
  }
  if (r.kind === 'top') {
    const d = open(r.d),
      s = d.top.find(x => !x.t.trim());
    if (s) {
      s.t = r.t;
      s.d = false;
      toast(`On your list for ${nice(r.d)}.`);
    } else {
      S.dump.push({ id: id(), t: r.t });
      toast(`${nice(r.d)} already has three things, so it is in Clear your head.`);
    }
  }
  if (r.kind === 'event') {
    open(r.d).ev.push({ id: id(), t: r.t, h: Math.min(r.h, 1425), len: 60, d: false });
    toast(`${nice(r.d)} at ${clock(r.h)}. It's in.`);
  }
  change();
}
const q = $('#quickText'),
  qh = $('#quickHint');
q.addEventListener('input', () => {
  const r = understand(q.value);
  qh.hidden = !r;
  if (r) qh.textContent = hint(r);
});
q.addEventListener('blur', () => setTimeout(() => (qh.hidden = true), 200));
$('#quick').addEventListener('submit', e => {
  e.preventDefault();
  const r = understand(q.value);
  if (!r) return q.focus();
  quickAdd(r);
  q.value = '';
  qh.hidden = true;
});
