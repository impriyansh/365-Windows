// Picks every goal idea, renames it the way people do, and reads all five questions.
// Nothing from the old idea may be left behind.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(),
    c = await b.newContext({ timezoneId: 'America/Los_Angeles' }),
    p = await c.newPage();
  p.on('pageerror', e => ok('no page errors', false, e.message));
  await p.clock.setFixedTime(new Date('2026-12-29T18:00:00Z'));
  await p.addInitScript(() =>
    localStorage.setItem('365-windows', JSON.stringify({ v: 1, name: 'Sam', settled: true, moved: true })),
  );
  await p.goto(PAGE + '#goals');
  const tab = n => p.click(`dialog [data-act=smartgo][data-n="${n}"]`);
  const start = async idea => {
    await p.locator('main [data-act=newgoal]:visible').first().click();
    if (idea != null) await p.click(`dialog [data-act=smartidea][data-n="${idea}"]`);
  };
  // Everything a person can read on the four questions after the name, hints included.
  const readAll = async () => {
    const out = [];
    for (const n of [1, 2, 3, 4]) {
      await tab(n);
      out.push(
        await p.evaluate(() => {
          const d = document.querySelector('dialog');
          return d.innerText + [...d.querySelectorAll('input, textarea')].map(e => ` ${e.value} ${e.placeholder}`);
        }),
      );
    }
    return out.join(' ').toLowerCase();
  };
  const left = [
    /book|ten pages/,
    /mile a|300|20 minute/,
    /dollar|1,?000|payday/,
    /introduce|five words/,
    /pick the place|three places/,
  ];
  for (let i = 0; i < 5; i++) {
    await start(i);
    await p.fill('dialog [name=n]', 'Run');
    const all = await readAll();
    ok(`idea ${i + 1} renamed to Run leaves nothing behind`, !left[i].test(all), all.match(left[i])?.[0]);
    await p.keyboard.press('Escape');
  }

  // idea, new name, the number and the unit that should be there
  for (const [idea, name, to, unit] of [
    [0, 'Read 20 books', '20', 'books'],
    [0, 'Read more books', '12', 'books'],
    [0, 'Run 100 miles', '100', 'miles'],
    [0, 'Run 2.5 km', '2.5', 'km'],
    [1, 'Walk 500 miles', '500', 'miles'],
    [1, 'Walk 500 km', '500', 'km'],
    [1, 'Walk 1,500 miles', '1500', 'miles'],
    [2, 'Save for a car', '1000', 'dollars'],
    [null, 'Swim 40 laps', '40', 'laps'],
    [null, 'Lose 12 lb', '', ''],
    [null, 'Run a 10k', '', ''],
    [null, 'Run 5 km in 30 minutes', '', ''],
  ]) {
    await start(idea);
    await p.fill('dialog [name=n]', name);
    await tab(1);
    const got = [await p.inputValue('dialog [name=to]'), await p.inputValue('dialog [name=unit]')];
    ok(`"${name}" gives ${to || 'no number'} ${unit}`, got[0] === to && got[1] === unit, got);
    await p.keyboard.press('Escape');
  }

  // What you filled in by hand is yours, even when the name changes later.
  await start(0);
  await tab(4);
  await p.fill('dialog [name=act]', 'Buy shoes');
  await tab(0);
  await p.fill('dialog [name=n]', 'Run');
  await tab(4);
  ok('your own first move stays', (await p.inputValue('dialog [name=act]')) === 'Buy shoes');
  await tab(2);
  ok('no number, no made-up pace', (await p.textContent('.pace-line')).startsWith('Add a number'));
  // Going from one idea to another only shows the last one.
  await tab(0);
  await p.click('dialog [data-act=smartidea][data-n="4"]');
  await p.click('dialog [data-act=smartidea][data-n="1"]');
  await tab(1);
  ok('the last idea wins', (await p.inputValue('dialog [name=unit]')) === 'miles');
  await b.close();
})();
