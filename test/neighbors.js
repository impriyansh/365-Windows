// Checks old saved data, the neighbors who move in, and the building colors.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
const U = PAGE;

(async () => {
  const b = await chromium.launch();
  {
    // data saved by version 1 must open
    const c = await b.newContext({ reducedMotion: 'reduce' }),
      p = await c.newPage();
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.addInitScript(() => {
      if (!localStorage.x) {
        localStorage.x = 1;
        localStorage['365-windows'] = JSON.stringify({
          v: 1,
          at: 5,
          cur: '$',
          monday: true,
          days: {
            '2026-12-29': {
              top: [
                { t: 'a', d: true },
                { t: '', d: false },
                { t: '', d: false },
              ],
              ev: [],
              en: null,
              hab: {},
            },
          },
          dump: [],
          goals: [{ id: 'q', n: 'Books', type: 'num', from: 0, now: 3, to: 24, steps: [] }],
          habits: [],
          wins: [],
          money: { budget: 2000, tank: { name: 'R', goal: 1000 }, log: [] },
        });
      }
    });
    await p.goto(U + '#goals');
    ok('old goal opens', await p.isVisible('text=3 of 24'));
    ok('old goal asks for missing parts', await p.isVisible('.nudge'));
    ok('lit letters S and M only', (await p.locator('main .smart .on').count()) == 2);
    await p.screenshot({ path: 'old-goal.png' });
  }
  {
    // neighbours arrive
    const c = await b.newContext({ viewport: { width: 1440, height: 950 }, timezoneId: 'America/Los_Angeles' }),
      p = await c.newPage();
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.clock.install({ time: new Date('2027-01-01T21:10:00-08:00') });
    await p.goto(U);
    await p.clock.runFor(4000);
    await p.click('[data-act=movein]');
    await p.click('[data-act=skipname]');
    await p.clock.runFor(2500);
    await p.goto(U + '#today');
    await p.clock.runFor(50);
    await p.fill('[data-k=top0]', 'Walk');
    await p.click('.three .tick >> nth=0');
    await p.clock.runFor(200);
    await p.screenshot({ path: 'reward.png' });
    ok('confetti', (await p.locator('.bit').count()) > 0);
    ok('window on', (await p.textContent('.mywindow')) == 'It is on');
    await p.clock.runFor(1500);
    ok('Olive moves in', (await p.textContent('dialog')).includes('Olive'));
    await p.screenshot({ path: 'meet.png' });
    await p.click('dialog .go');
    await p.click('.three .tick >> nth=0');
    await p.clock.runFor(50);
    await p.click('.three .tick >> nth=0');
    await p.clock.runFor(2000);
    ok('greeted only once', (await p.locator('dialog[open]').count()) == 0);
    for (const t of ['a', 'b', 'c']) {
      await p.fill('[data-k=dump]', t);
      await p.press('[data-k=dump]', 'Enter');
      await p.clock.runFor(50);
    }
    await p.click('[data-act=pickone]');
    await p.clock.runFor(6000);
    ok('picks one', (await p.textContent('#toast')).startsWith('This one:'), await p.textContent('#toast'));
    await p.click('#nav a[href="#building"]');
    await p.clock.runFor(100);
    await p.click('[data-act=decorate]');
    await p.click('[data-act=paint][data-n="2"]');
    await p.fill('dialog [name=t]', 'Casa <b>P</b>');
    await p.click('dialog .go');
    await p.clock.runFor(100);
    ok('sign', (await p.textContent('.sign')) == 'Casa <b>P</b>');
    await p.screenshot({ path: 'night.png', fullPage: true });
    await p.click('#sound');
    await p.clock.runFor(50);
    ok('sound off kept', (await p.evaluate(() => JSON.parse(localStorage['365-windows']).sound)) === false);
    for (const [n, h] of [
      ['morning', 8],
      ['day', 12],
      ['evening', 18],
    ]) {
      await p.clock.setFixedTime(new Date(`2027-01-01T${String(h).padStart(2, 0)}:10:00-08:00`));
      await p.reload();
      await p.evaluate(() => document.querySelectorAll('*').forEach(() => 0));
      await p.screenshot({ path: n + '.png' });
    }
  }
  await b.close();
})().catch(e => {
  console.log(e.message.slice(0, 600));
  process.exit(1);
});
