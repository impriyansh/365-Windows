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
  await p.addInitScript(
    () =>
      localStorage.getItem('365-windows') ||
      localStorage.setItem('365-windows', JSON.stringify({ v: 1, name: 'Sam', settled: true, moved: true })),
  );
  await p.goto(PAGE + '#goals');
  const tab = n => p.click(`dialog [data-act=smartgo][data-n="${n}"]`);
  const start = async idea => {
    await p.locator('main [data-act=newgoal]:visible').first().click();
    if (await p.isVisible('dialog .fresh')) await p.click('dialog .fresh');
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
  // A goal of your own can be finished from Achievable: number, unit, date and your own words are all there.
  await p.fill('dialog [name=to]', '365');
  await p.fill('dialog [name=unit]', 'miles');
  ok(
    'the pace shows while you type',
    /mile/.test(await p.textContent('.pace-line')),
    await p.textContent('.pace-line'),
  );
  await p.fill('dialog [name=help]', 'Sam runs with me');
  ok('your own words light the A', (await p.locator('dialog .smart .on b').allTextContents()).includes('A'));
  await tab(1);
  ok('Measurable has the same number', (await p.inputValue('dialog [name=to]')) === '365');
  await tab(4);
  await p.click('dialog .go.grow');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('365-windows')).goals[0]);
  ok('it is all saved', saved.to === 365 && saved.unit === 'miles' && saved.help === 'Sam runs with me', saved);
  ok('and shown on the goal', (await p.textContent('main')).includes('What helps: Sam runs with me'));
  await p.reload();
  ok('and still there after a reload', (await p.textContent('main')).includes('What helps'));
  // Steps can be written there too.
  await start();
  await p.fill('dialog [name=n]', 'Move house');
  await tab(1);
  await p.click('dialog [data-act=smarttype][data-n=steps]');
  await tab(2);
  await p.fill('dialog [name=steps]', 'Find a place\nPack');
  ok(
    'steps give a pace too',
    /step/.test(await p.textContent('.pace-line')) && !/Write/.test(await p.textContent('.pace-line')),
  );
  // Straight to Achievable on an empty goal: it asks for the number, not for a date that is already fine.
  await p.keyboard.press('Escape');
  await start();
  await tab(2);
  const empty = await p.innerText('dialog');
  ok(
    'an empty goal asks for a number',
    /Add a number to see the pace/.test(empty) && !/date after today|will\.\.\./.test(empty),
    empty,
  );
  // Going from one idea to another only shows the last one.
  await tab(0);
  await p.click('dialog [data-act=smartidea][data-n="4"]');
  await p.click('dialog [data-act=smartidea][data-n="1"]');
  await tab(1);
  ok('the last idea wins', (await p.inputValue('dialog [name=unit]')) === 'miles');

  // An idea's steps are only examples: gray, gone when you type, and never saved unless you ask for them.
  await p.keyboard.press('Escape');
  await start(4);
  await tab(1);
  const box = p.locator('dialog [name=steps]');
  ok('the steps box starts empty', (await box.inputValue()) === '');
  ok('with the examples in gray', (await box.getAttribute('placeholder')).startsWith('Pick the place\nSet the budget'));
  await p.click('dialog .go.grow');
  ok('examples do not count as your steps', (await p.textContent('.err')) === 'Add at least one step.');
  await box.fill('Ask Mia where to go');
  ok('the button goes when you type', !(await p.isVisible('dialog .use-steps')));
  await tab(4);
  ok('the first move is an example too', (await p.inputValue('dialog [name=act]')) === '');
  await tab(1);
  ok('your steps stay', (await box.inputValue()) === 'Ask Mia where to go');
  await box.fill('');
  await p.click('dialog .use-steps');
  ok('one press uses the examples', (await box.inputValue()).split('\n').length === 5);
  await box.fill('Ask Mia where to go');
  await tab(4);
  await p.click('dialog .go.grow');
  const trip = await p.evaluate(() => JSON.parse(localStorage.getItem('365-windows')).goals.at(-1));
  ok(
    'only your own words are saved',
    trip.steps.map(x => x.t).join() === 'Ask Mia where to go' && trip.act === '',
    trip,
  );
  // The x in the corner is there on every question, and it closes without saving.
  const count = () => p.evaluate(() => JSON.parse(localStorage.getItem('365-windows')).goals.length);
  const before = await count();
  for (const n of [0, 1, 2, 3, 4]) {
    await start(1);
    await tab(n);
    await p.click('dialog [aria-label=Close]');
    ok(`the x closes question ${n + 1}`, !(await p.isVisible('dialog')) && (await count()) === before);
  }
  // Closing halfway keeps what you typed, whichever way you close it.
  for (const [how, close] of [
    ['the x', () => p.click('dialog [aria-label=Close]')],
    ['Escape', () => p.keyboard.press('Escape')],
    ['a click outside', () => p.mouse.click(5, 5)],
  ]) {
    await start();
    await p.fill('dialog [name=n]', 'Run 100 miles');
    await tab(3);
    await p.fill('dialog [name=why]', 'It clears my head');
    await close();
    await p.locator('main [data-act=newgoal]:visible').first().click();
    ok(`${how} keeps your place`, (await p.inputValue('dialog [name=why]')) === 'It clears my head');
    await tab(1);
    ok('and the rest', (await p.inputValue('dialog [name=to]')) === '100');
    await p.keyboard.press('Escape');
  }
  await p.locator('main [data-act=newgoal]:visible').first().click();
  await p.click('dialog .fresh');
  ok('Start fresh is empty', (await p.inputValue('dialog [name=n]')) === '');
  await p.keyboard.press('Escape');
  await p.locator('main [data-act=newgoal]:visible').first().click();
  ok('an empty goal is not kept', !(await p.isVisible('dialog .fresh')));
  await p.keyboard.press('Escape');
  await p.locator('main [data-act=smart]').first().click();
  await p.fill('dialog [name=n]', 'Oops');
  await p.click('dialog [aria-label=Close]');
  await start();
  ok(
    'closing a change changes nothing',
    (await p.inputValue('dialog [name=n]')) === '' && !(await p.textContent('main')).includes('Oops'),
  );
  ok('none of it was saved as a goal', (await count()) === before);
  await b.close();
})();
