// The date card on Home must know about timed plans, not only the three things.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(),
    c = await b.newContext({ timezoneId: 'America/Los_Angeles' }),
    p = await c.newPage();
  p.on('pageerror', e => ok('no page errors', false, e.message));
  await p.clock.setFixedTime(new Date('2026-12-29T18:00:00Z'));
  await p.goto(PAGE);
  for (const [name, ev, want] of [
    ['none', [], /No plan for today yet/],
    ['later', [{ id: 'a', t: 'Gym', h: 1020, len: 60, d: false }], /Next: Gym at 5 PM/],
    ['done', [{ id: 'a', t: 'Gym', h: 1020, len: 60, d: true }], /Nothing left on the schedule today/],
  ]) {
    await p.addInitScript(
      ev =>
        localStorage.setItem(
          '365-windows',
          JSON.stringify({
            v: 1,
            name: 'Sam',
            settled: true,
            moved: true,
            days: { '2026-12-29': { top: [], ev, en: null, hab: {} } },
          }),
        ),
      ev,
    );
    await p.reload();
    await p.waitForTimeout(500);
    const t = await p.evaluate(
      () =>
        [...document.querySelectorAll('.card')].find(x => /Dec 29/.test(x.querySelector('h2')?.textContent))
          ?.innerText || 'no card',
    );
    ok(`date card, ${name}`, want.test(t) && (name === 'none' || !/No plan/.test(t)), t);
  }
  await b.close();
})();
