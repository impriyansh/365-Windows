// Checks pop-ups, boxes and buttons at phone size.
// Things the iPhone test found: box text size, date boxes, pop-ups above the keyboard, wording.
const { PAGE, ok } = require('./tools');
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
      ...devices['iPhone 14'],
      defaultBrowserType: undefined,
      timezoneId: 'America/Los_Angeles',
      locale: 'en-US',
      reducedMotion: 'reduce',
    }),
    p = await c.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', e => ok('no page errors', false, e.message));
  await p.clock.setFixedTime(new Date('2026-12-29T18:00:00Z')); // some words only show before the year starts
  await p.goto(PAGE);
  await p.waitForTimeout(200);
  const small = async n => {
    const r = await p.evaluate(() =>
      [...document.querySelectorAll('input,select,textarea')]
        .filter(
          e =>
            e.offsetParent &&
            parseFloat(getComputedStyle(e).fontSize) < 16 &&
            !['range', 'checkbox', 'file'].includes(e.type),
        )
        .map(e => e.name || e.id || e.outerHTML.slice(0, 80)),
    );
    ok('16px boxes: ' + n, !r.length, r);
  };
  await p.tap('[data-act=movein]');
  await small('name');
  await p.fill('dialog [name=t]', 'Sam');
  await p.tap('dialog .go');
  for (const h of ['building', 'today', 'goals', 'dreams', 'habits', 'money', 'wins']) {
    await p.tap(`#nav a[href="#${h}"]`);
    await p.waitForTimeout(80);
    await small(h);
  }
  ok('wins says Dec and Jan', (await p.textContent('.night')).includes('Dec and Jan'));
  await p.screenshot({ path: 'i-wins.png' });
  await p.tap('#nav a[href="#today"]');
  await p
    .locator('.hour')
    .nth(14)
    .tap({ position: { x: 90, y: 20 } });
  await small('event');
  await p.screenshot({ path: 'i-ev.png' });
  await p.evaluate(() => {
    const r = document.documentElement;
    r.style.setProperty('--room', '380px');
    r.style.setProperty('--lift', '0px');
    r.classList.add('typing');
  });
  await p.waitForTimeout(60);
  await p.screenshot({ path: 'i-evk.png' });
  const k = await p.evaluate(() => {
    const r = document.querySelector('dialog .go').getBoundingClientRect();
    return [r.top, r.bottom];
  });
  ok('Add button above the keyboard', k[1] <= 380 && k[0] > 0, k);
  await p.evaluate(() => document.documentElement.classList.remove('typing'));
  await p.tap('dialog [data-act=close]').catch(() => p.keyboard.press('Escape'));
  await p.tap('#nav a[href="#goals"]');
  await p.tap('[data-act=idea] >> nth=0').catch(() => p.tap('main [data-act=newgoal]'));
  for (let i = 0; i < 5; i++) {
    await small('goal ' + (i + 1));
    await p.screenshot({ path: `i-g${i}.png` });
    const o = await p.evaluate(() => {
      const d = document.querySelector('dialog');
      return d.scrollWidth - d.clientWidth;
    });
    ok('goal ' + (i + 1) + ' fits', o <= 0, o);
    if (i == 2) {
      ok(
        '1 book a month',
        (await p.textContent('.pace-line')) === 'About 1 book a month.',
        await p.textContent('.pace-line'),
      );
      await p.tap('dialog [data-n=easy]');
    }
    if (i == 1)
      ok('no double count', !(await p.textContent('.plan-line')).includes('from 0'), await p.textContent('.plan-line'));
    if (i < 4) await p.tap('dialog .go.grow');
  }
  await b.close();
})().catch(e => {
  console.log(e.message.slice(0, 500));
  process.exit(1);
});
