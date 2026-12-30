// Opens the planner at nine screen sizes. The whole building should fit on normal screens, and nothing may stick out sideways.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [
    [1280, 633],
    [1280, 720],
    [1280, 800],
    [1440, 789],
    [1512, 860],
    [1920, 1000],
    [1024, 768],
    [800, 1100],
    [390, 844],
  ])
    for (const peek of [0, 1]) {
      const p = await b.newPage({
        viewport: { width: w, height: h },
        reducedMotion: 'reduce',
        timezoneId: 'America/Los_Angeles',
      });
      p.on('pageerror', e => ok('no page errors', false, e.message));
      await p.goto(PAGE);
      await p.waitForTimeout(200);
      const hello = await p.evaluate(() => {
        const r = [...document.querySelectorAll('#intro button')].map(e => e.getBoundingClientRect());
        return Math.min(...r.map(x => innerHeight - x.bottom));
      });
      if (peek) await p.click('[data-act=peek]');
      else {
        await p.click('[data-act=movein]');
        await p.fill('dialog [name=t]', 'Sam');
        await p.click('dialog .go');
      }
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({
        street: Math.round(innerHeight - document.querySelector('.walk').getBoundingClientRect().bottom),
        pane: Math.round(document.querySelector('.pane').getBoundingClientRect().height),
        over: document.documentElement.scrollWidth - innerWidth,
      }));
      ok(
        `${w}x${h} ${peek ? 'example' : 'new'}`,
        r.over <= 0 && hello > 0 && r.pane > 10 && (h < 700 || r.street > 0),
        { ...r, hello },
      );
      await p.screenshot({ path: `fit-${w}-${h}-${peek}.png` });
      await p.close();
    }
  await b.close();
})();
