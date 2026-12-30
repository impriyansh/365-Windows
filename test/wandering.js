// Clicks and types at random, in no sensible order, and after every step checks things that must always be true.
// The random choices come from a number, so a failure can be repeated: node test/wandering.js 7
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
const seeds = process.argv[2] ? [+process.argv[2]] : [1, 2, 3, 4, 5, 8];
const dice = seed => () => {
  // A small random number maker that gives the same row of numbers for the same seed.
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const NAMES = [
  'Run',
  '',
  'Walk 500 miles',
  'Read 20 books',
  'Swim 40 laps',
  'Save 1,500 dollars',
  'Learn piano',
  'Lose 12 lb',
];
const NUMBERS = ['', '5', '100', '2.5', '1500'];
const TEXT = ['', 'Because', 'Sam runs with me', 'Dentist friday 3pm', '12', '<b>x</b>'];
const TITLES = [
  /^What do you want/,
  /^How will you know/,
  /^Does this pace/,
  /^Why does it matter/,
  /^Lock in the date/,
];

(async () => {
  const b = await chromium.launch();
  const wander = async (seed, where) => {
    const r = dice(seed),
      pick = list => list[Math.floor(r() * list.length)],
      c = await b.newContext({
        timezoneId: 'America/Los_Angeles',
        reducedMotion: 'reduce',
        viewport: pick([
          { width: 1280, height: 800 },
          { width: 390, height: 844 },
        ]),
      }),
      p = await c.newPage(),
      did = [],
      wrong = [];
    p.setDefaultTimeout(500);
    p.on('pageerror', e => wrong.push('error: ' + e.message));
    await p.clock.setFixedTime(new Date(pick(['2026-12-29T18:00:00Z', '2027-06-15T18:00:00Z'])));
    await p.addInitScript(
      () =>
        localStorage.getItem('365-windows') ||
        localStorage.setItem('365-windows', JSON.stringify({ v: 1, name: 'Sam', settled: true, moved: true })),
    );
    await p.goto(PAGE + '#goals');
    for (let i = 0; i < 60 && !wrong.length; i++) {
      if (where === 'goals' && !(await p.isVisible('dialog'))) {
        await p.locator('main [data-act=newgoal]:visible, main [data-act=smart]:visible').nth(0).click();
        did.push('open a goal');
      }
      // Number every button and box a person could use now, then use one of them.
      const things = await p.evaluate(() => {
        document.querySelectorAll('[data-wander]').forEach(e => e.removeAttribute('data-wander'));
        const top = document.querySelector('dialog[open]') || document.body;
        return [...top.querySelectorAll('button, input, textarea')]
          .filter(
            e =>
              e.offsetParent &&
              !e.disabled &&
              !['range', 'file', 'color'].includes(e.type) &&
              !/copy|share|picture|photo|save.*(file|pic)|print/i.test(e.dataset.act || e.id),
          )
          .map((e, i) => {
            e.dataset.wander = i;
            return {
              i,
              tag: e.tagName,
              type: e.type,
              name: e.name,
              act: e.dataset.act || '',
              n: e.dataset.n,
              say: (e.getAttribute('aria-label') || e.textContent || e.name || '').trim().slice(0, 30),
            };
          });
      });
      if (!things.length) break;
      const x = pick(things),
        el = p.locator(`[data-wander="${x.i}"]`).first();
      try {
        if (x.tag !== 'BUTTON' && !['checkbox', 'radio'].includes(x.type)) {
          const v =
            x.type === 'number'
              ? pick(NUMBERS)
              : x.type === 'date'
                ? pick(['2027-12-31', '2027-03-01', '2020-01-01', ''])
                : x.type === 'time'
                  ? '15:00'
                  : x.name === 'n'
                    ? pick(NAMES)
                    : pick(TEXT);
          await el.fill(v);
          did.push(`type "${v}" in ${x.name || x.say}`);
        } else {
          await el.click();
          did.push(`click ${x.act} ${x.n ?? ''} "${x.say}"`);
        }
      } catch (e) {
        did.push(`(could not reach "${x.say}")`);
      }
      const now = await p.evaluate(() => {
        const d = document.querySelector('dialog[open]'),
          val = n => d?.querySelector(`[name=${n}]`)?.value;
        return {
          all: document.body.innerText + [...document.querySelectorAll('input')].map(e => ' ' + e.value).join(''),
          open: !!d,
          shut: d?.querySelectorAll('.x[data-act=close]').length,
          smart: !!d?.querySelector('[data-form=smart]'),
          title: d?.querySelector('h2')?.textContent || '',
          here: [...(d?.querySelectorAll('.smart button') || [])].findIndex(e => e.classList.contains('here')),
          line: d?.querySelector('.plan-line')?.textContent || '',
          pace: d?.querySelector('.pace-line')?.textContent || '',
          by: val('by'),
          today: new Date().toLocaleDateString('en-CA'),
          wide: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const bad = now.all.match(/\b(undefined|NaN|Infinity|\[object)\b/);
      if (bad) wrong.push(`the page says ${bad[0]}`);
      if (now.open && now.shut !== 1) wrong.push(`this pop-up has ${now.shut} close buttons`);
      if (now.wide > 1) wrong.push(`the page is ${now.wide} px too wide`);
      if (now.smart) {
        if (x.act === 'smartgo' && did.at(-1).startsWith('click') && now.here !== +x.n)
          wrong.push(`letter ${+x.n + 1} did not open`);
        if (now.here >= 0 && !TITLES[now.here].test(now.title)) wrong.push('the letter and the question do not match');
        if (/date after today/.test(now.pace) && now.by > now.today)
          wrong.push('it complains about a date that is fine');
        // "Walk 500 miles, from 0 to 300 miles"
        const m = now.line.match(/^\p{L}+ ([\d,.]+) (\p{L}+), from \S+ to ([\d,.]+) (\p{L}+)/u);
        if (m && !/^lose/i.test(now.line) && m[2] === m[4] && m[1].replace(/,/g, '') !== m[3].replace(/,/g, ''))
          wrong.push('two numbers: ' + now.line);
      }
    }
    const missed = did.filter(x => x.startsWith('(')).length;
    ok(`number ${seed} could reach most things ${where}`, missed < did.length / 3, did);
    ok(`wandering ${where}, number ${seed}: ${did.length} steps`, !wrong.length, { wrong, last: did.slice(-12) });
    await c.close();
  };
  await Promise.all(
    [0, 1, 2].map(async k => {
      for (const s of seeds.filter((x, i) => i % 3 === k)) {
        await wander(s, 'goals');
        await wander(s, 'everywhere');
      }
    }),
  );
  await b.close();
})();
