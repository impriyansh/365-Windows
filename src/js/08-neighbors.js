/* ---------- Neighbors who move in as windows light up ---------- */
// Windows needed, name, what they are like, skin, hair color, hair style, jumper, wall, extra
const NEIGHBORS = [
  [0, 'Biscuit', 'Runs the café. Has never paid for a fish.', '', '', 'cat', '#e79a3f', '#cfe6e2', ''],
  [
    1,
    'Olive',
    "Waters everyone's plants, even the plastic ones.",
    '#c98d62',
    '#3a2419',
    'bun',
    '#39774a',
    '#ffe3b0',
    'plant',
  ],
  [
    3,
    'Theo',
    'Practices the same piano song every night. It is getting better.',
    '#f1c7a3',
    '#8a4b22',
    'short',
    '#2a6ba8',
    '#f7d3c4',
    'note',
  ],
  [
    5,
    'Mrs. Park',
    "Knows everybody's birthday. Will bring soup.",
    '#efc9a0',
    '#b9bec2',
    'bob',
    '#b84a72',
    '#d5ead9',
    'glasses',
  ],
  [8, 'Zuri', 'Training for a marathon on the stairs.', '#6d4128', '#1d1412', 'curls', '#e79a3f', '#cfe3f2', ''],
  [
    12,
    'Gus',
    'Fixes bikes. Has eleven bikes. Rides none of them.',
    '#eab690',
    '#c2572b',
    'beard',
    '#17616b',
    '#ffe3b0',
    '',
  ],
  [
    17,
    'Noor',
    'Paints the view from the window, one color at a time.',
    '#d6a077',
    '#17616b',
    'scarf',
    '#77509b',
    '#ffe9ef',
    '',
  ],
  [23, 'Pickle', 'A very good dog. Greets everyone at the elevator.', '', '', 'dog', '#8a5a34', '#ffd9a0', ''],
  [
    30,
    'Ines',
    'Bakes at 5 AM. The whole floor smells like bread.',
    '#e2ad84',
    '#5b2d18',
    'long',
    '#fff3dc',
    '#e9b9a7',
    '',
  ],
  [
    40,
    'Kofi',
    'Tells long stories. They are worth it.',
    '#5a3422',
    '#e8e8e4',
    'short',
    '#bd4129',
    '#cfe6e2',
    'glasses',
  ],
  [50, 'Mei', 'Builds tiny ships in tiny bottles.', '#f3d0ab', '#1c1a22', 'bob', '#e0b33a', '#d6dff4', ''],
  [
    65,
    'Rafa',
    'Plays guitar on the fire escape. Takes requests.',
    '#b97a50',
    '#201613',
    'long',
    '#39774a',
    '#f7d3c4',
    'note',
  ],
  [80, 'Bea', 'Keeps bees on the roof. Everybody gets honey.', '#f6d3b8', '#d9a13b', 'bun', '#a3690f', '#d5ead9', ''],
  [
    100,
    'Captain',
    'A retired sailor. Still salutes the ferry.',
    '#e8b491',
    '#eeeeea',
    'beard',
    '#15395c',
    '#cfe3f2',
    '',
  ],
  [
    125,
    'Amara',
    'Studies the stars. Named one after your wins.',
    '#7a4a2e',
    '#241613',
    'curls',
    '#77509b',
    '#c9d4ee',
    'glasses',
  ],
  [150, 'Socks', "Biscuit's cousin. They are not speaking.", '', '', 'cat', '#3b4a52', '#ffe3b0', ''],
  [
    180,
    'Leo',
    'Six years old. Has questions about all of it.',
    '#f2c39c',
    '#d08a3a',
    'curls',
    '#2a9bb0',
    '#ffe9ef',
    '',
  ],
  [210, 'Priya', 'Dances in the kitchen. Curtains open.', '#b67a4e', '#1b1210', 'long', '#d4552f', '#fbe3a6', ''],
  [
    245,
    'Walt',
    'Wins every chess game against himself.',
    '#efc3a2',
    '#dfe3e4',
    'short',
    '#6b7f3a',
    '#e4dcf0',
    'glasses',
  ],
  [280, 'Yuki', 'Folds a paper bird for every good day.', '#f5d5b3', '#2b2430', 'bun', '#b84a72', '#d5ead9', ''],
  [
    320,
    'Samira',
    'Hosts dinner for the whole building. Bring a chair.',
    '#cf966a',
    '#8c3254',
    'scarf',
    '#a3690f',
    '#cfe6e2',
    '',
  ],
  [365, 'You', 'The one who lit every single window.', '#dba27a', '#2a1c16', 'short', '#ffd65a', '#2f8584', 'crown'],
];
const prevNeed = x => NEIGHBORS[NEIGHBORS.indexOf(x) - 1]?.[0] ?? 0;
function litDays() {
  const out = [];
  for (let k = YEAR + '-01-01'; k <= YEAR + '-12-31'; k = shift(k, 1)) if (doneOn(k)) out.push(k);
  return out;
}
// Each neighbor lives in the window that brought them here: the 8th lit day is the 8th neighbor's home, and so on.
const whoLives = () => {
  const l = litDays(),
    m = new Map();
  for (const x of NEIGHBORS) if (x[0] && l[x[0] - 1]) m.set(l[x[0] - 1], x);
  return m;
};
function portrait([, , , skin, hair, style, top, wall, extra]) {
  let p = '';
  if (style === 'cat')
    p = `<path d="M30 92c-4-24 4-34 20-34s24 10 20 34z" fill="${top}"/><path d="M30 54V28l13 9h14l13-9v26c0 12-9 18-20 18s-20-6-20-18z" fill="${top}"/><path d="M35 37v9l6-5zM65 37v9l-6-5z" fill="#f3b5a5"/><circle cx="42" cy="52" r="3.500" fill="#17323a"/><circle cx="58" cy="52" r="3.500" fill="#17323a"/><path d="M47 58h6l-3 3.500z" fill="#f3b5a5"/><path d="M24 57l12 2M24 65l12-2M76 57l-12 2M76 65l-12-2" stroke="#fff" stroke-width="1.500"/><path d="M44 88c0-10 3-16 6-16s6 6 6 16z" fill="#fff6e6"/>`;
  else if (style === 'dog')
    p = `<path d="M26 92c-2-22 8-32 24-32s26 10 24 32z" fill="${top}"/><path d="M33 36c0-10 8-15 17-15s17 5 17 15v18c0 11-8 17-17 17s-17-6-17-17z" fill="${top}"/><path d="M34 28c-10-1-15 8-13 25 1 6 9 5 12-3zM66 28c10-1 15 8 13 25-1 6-9 5-12-3z" fill="#5c3719"/><ellipse cx="50" cy="56" rx="11" ry="10" fill="#fff0db"/><circle cx="42" cy="42" r="3.200" fill="#17323a"/><circle cx="58" cy="42" r="3.200" fill="#17323a"/><path d="M45 51h10l-5 6z" fill="#17323a"/><path d="M46 61h8v5a4 4 0 0 1-8 0z" fill="#e0719a"/><path d="M35 72h30v6H35z" fill="#bd4129"/>`;
  else {
    const back =
      {
        bun: `<circle cx="50" cy="15" r="10" fill="${hair}"/>`,
        long: `<path d="M28 78V42c0-17 10-25 22-25s22 8 22 25v36z" fill="${hair}"/>`,
        bob: `<path d="M27 60V42c0-17 10-25 23-25s23 8 23 25v18z" fill="${hair}"/>`,
        curls: `<g fill="${hair}"><circle cx="50" cy="24" r="15"/><circle cx="34" cy="31" r="12"/><circle cx="66" cy="31" r="12"/><circle cx="28" cy="45" r="10"/><circle cx="72" cy="45" r="10"/></g>`,
        scarf: `<path d="M25 80V44c0-19 11-28 25-28s25 9 25 28v36z" fill="${hair}"/>`,
      }[style] || '';
    const front =
      {
        scarf: '',
        curls: `<path d="M33 40c4-9 30-9 34 0-8-4-26-4-34 0z" fill="${hair}"/>`,
        beard: `<path d="M33 40c0-14 8-20 17-20s17 6 17 20c-6-7-28-7-34 0z" fill="${hair}"/><path d="M33 47c2 6 8 6 17 6s15 0 17-6c2 18-5 27-17 27S31 65 33 47z" fill="${hair}"/><path d="M44 58h12" stroke="${skin}" stroke-width="3" stroke-linecap="round"/>`,
      }[style] ?? `<path d="M32 44c-1-17 8-24 18-24s19 7 18 24c-3-10-9-13-14-13-7 3-18 3-22 13z" fill="${hair}"/>`;
    p = `${back}<path d="M18 94c0-18 14-23 32-23s32 5 32 23z" fill="${top}"/><path d="M43 60h14v13c-4 5-10 5-14 0z" fill="${skin}"/><path d="M43 64h14v4c-5 4-10 3-14 0z" fill="#0002"/><path d="M33 40c0-11 7-17 17-17s17 6 17 17v8c0 11-8 18-17 18s-17-7-17-18z" fill="${skin}"/>${front}<circle cx="43" cy="46" r="2.300" fill="#17323a"/><circle cx="57" cy="46" r="2.300" fill="#17323a"/>${style === 'beard' ? '' : '<path d="M45 55c3 3.500 7 3.500 10 0" stroke="#17323a" stroke-width="2" fill="none" stroke-linecap="round"/>'}`;
  }
  p +=
    {
      glasses:
        '<g fill="none" stroke="#17323a" stroke-width="2"><circle cx="42.500" cy="46" r="6"/><circle cx="57.500" cy="46" r="6"/><path d="M48.500 46h3"/></g>',
      plant:
        '<path d="M74 94V80h16v14z" fill="#bd4129"/><path d="M82 80c-10-4-10-14-6-20 7 5 8 11 6 20 0-10 5-15 11-15 1 9-3 14-11 15" fill="#1f7a5c"/>',
      note: '<path d="M80 40V22l12-3v17" stroke="#17323a" stroke-width="3" fill="none"/><circle cx="77" cy="40" r="4.500" fill="#17323a"/><circle cx="89" cy="36" r="4.500" fill="#17323a"/>',
      crown: '<path d="M35 22V6l8 7 7-10 7 10 8-7v16z" fill="#ffd65a" stroke="#a77c0c" stroke-width="1.500"/>',
    }[extra] || '';
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${wall}"/>${p}<path d="M0 92h100v8H0z" fill="#e9d9c0"/><rect x="2.500" y="2.500" width="95" height="95" fill="none" stroke="#fff" stroke-width="5"/></svg>`;
}
const curtain = () =>
  '<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#3b5a61"/><path d="M0 0h48c0 40-8 70-30 92H0zM100 0H52c0 40 8 70 30 92h18z" fill="#6f8f94"/><path d="M14 0c2 36 0 66-6 92M32 0c0 36-6 62-16 84M86 0c-2 36 0 66 6 92M68 0c0 36 6 62 16 84" stroke="#5a797e" stroke-width="3" fill="none"/><path d="M0 92h100v8H0z" fill="#b9c9c9"/><rect x="2.500" y="2.500" width="95" height="95" fill="none" stroke="#dbe6e6" stroke-width="5"/></svg>';
const meetBox = (x, fresh) =>
  show(
    `<div class="meet">${portrait(x)}<div><p class="soft">${fresh ? 'Someone just moved in' : x[0] ? `Moved in at ${plural(x[0], 'window')}` : 'Here since day one'}</p><h2 class="quote">${x[1]}</h2><p>${x[2]}</p></div><button class="go" data-act="close">${fresh ? 'Say hello' : 'Bye for now'}</button></div>`,
  );
// Checks if someone new has moved in since last time.
function greet() {
  if (example) return;
  countWins();
  const n = litDays().length,
    got = NEIGHBORS.filter(x => x[0] && x[0] <= n);
  if (got.length > S.met) {
    S.met = got.length;
    const x = got.at(-1);
    setTimeout(
      () => {
        if (!box.open) {
          meetBox(x, true);
          chime(5);
        }
      },
      calm ? 0 : 900,
    );
  }
}
function decorate(name = S.house) {
  show(
    `<form data-form="house"><h2>Make it yours</h2><label>Name on the front<input name="t" maxlength="24" value="${esc(name)}" placeholder="The Lantern"></label><div><h3>Paint</h3><div class="paints">${PAINT.map((p, i) => `<button type="button" data-act="paint" data-n="${i}" aria-pressed="${S.paint === i}" style="background:${p[1]}">${p[0]}</button>`).join('')}</div></div><div><h3>Behind the building</h3><div class="chips" style="margin-top:8px">${SCENE.map((n, i) => `<button type="button" class="alt" data-act="scene" data-n="${i}" aria-pressed="${S.scene === i}">${n}</button>`).join('')}</div></div><button class="go">Done</button></form>`,
  );
}

// The greeting on the home page: the time of day, the name, and one line about how today looks.
function hello(t, todo, next) {
  const h = new Date().getHours(),
    hi = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening',
    n = doneOn(t),
    bits = [];
  bits.push(
    n > 3
      ? `Your window is glowing. Enjoy the ${h < 17 ? 'day' : 'evening'}.`
      : next
        ? `Next up: ${esc(next.t || 'Untitled')} at ${clock(next.h)}.`
        : todo
          ? `${plural(todo, 'thing')} left on your list today.`
          : n
            ? `${plural(n, 'thing')} done today. Nice.`
            : 'What is one thing you want to get done today?',
  );
  return `<div class="top hello-top"><div><h1>${hi}${S.name ? ', ' + esc(S.name) : ''}</h1><p>${bits.join(' ')}</p></div><button class="view" data-act="nextscene" data-k="view" aria-label="Change what is behind the building. Now: ${SCENE[S.scene]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 18 6-8 4 5 3-3 5 6z"/><circle cx="16.500" cy="7" r="2"/></svg><span>${SCENE[S.scene]}</span></button></div>`;
}
const HABITS = [
  'Drink water first thing',
  'Walk ten minutes',
  'Read two pages',
  'Tidy for five minutes',
  'Phone away by 10',
];
const planned = k => look(k).ev.length > 0 || look(k).top.some(x => x.t.trim()) || S.rep.some(x => comesOn(x, k));
// A short list for the first day. It goes away once all four are done.
function settleCard() {
  if (example || S.settled) return '';
  const l = [
    ['Name your building', !!S.house, 'decorate', ''],
    ['Pick one small habit', S.habits.length > 0, 'go', 'habits'],
    ['Set one goal', S.goals.length > 0, 'go', 'goals'],
    ['Write down one win', S.wins.length > 0, 'go', 'wins'],
  ];
  if (l.every(x => x[1])) {
    S.settled = true;
    save();
    setTimeout(() => {
      chime(4);
      toast('All settled in. Welcome home.');
    });
    return '';
  }
  return `<section class="card"><h2>Settle in</h2><ul class="settle">${l.map(([w, d, a, p]) => `<li>${d ? `<span class="done">${w}</span>` : `<button data-act="${a}" data-p="${p}">${w}</button>`}</li>`).join('')}</ul></section>`;
}
// Seven small windows for this week, with what got done.
function weekCard() {
  const t = today(),
    start = shift(t, -((date(t).getDay() - (S.monday ? 1 : 0) + 7) % 7)),
    days = [0, 1, 2, 3, 4, 5, 6].map(n => shift(start, n));
  const n = days.reduce((a, k) => a + doneOn(k), 0),
    wins = S.wins.filter(w => w.d >= start && w.d <= days[6]).length;
  return `<section class="card"><h2>This week</h2><div class="seven">${days.map(k => `<button data-act="goday" data-d="${k}" class="${k === t ? 'now' : ''}" aria-label="${nice(k)}, ${plural(doneOn(k), 'thing')} done"><i class="l${level(doneOn(k))}"></i>${DAY[date(k).getDay()][0]}</button>`).join('')}</div><p class="soft">${n ? `${plural(n, 'thing')} done${wins ? `, ${plural(wins, 'win')} among them` : ''}.` : 'A fresh week. One small thing gets it going.'}</p></section>`;
}
