// While the windows fly in, count how many are showing. The number may only go up, and must reach 365.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [
    [1280, 800],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.goto(PAGE);
    await p.waitForTimeout(2600);
    await p.click('[data-act=movein]');
    await p.fill('dialog [name=t]', 'Sam');
    const seen = await p.evaluate(
      () =>
        new Promise(r => {
          const o = [];
          document.querySelector('dialog .go').click();
          const t0 = performance.now();
          const f = () => {
            const main = document.querySelector('#main');
            o.push([
              Math.round(performance.now() - t0),
              [...document.querySelectorAll('.pane:not(.off)')].filter(e => getComputedStyle(e).opacity > 0.5).length,
            ]);
            performance.now() - t0 < 2600 ? requestAnimationFrame(f) : r(o);
          };
          f();
        }),
    );
    const k = seen.filter((x, i) => i % 12 == 0).map(x => x[1]);
    let jump = 0;
    for (let i = 1; i < seen.length; i++) jump = Math.max(jump, seen[i][1] - seen[i - 1][1]);
    ok(`all 365 windows land at ${w} wide`, seen.at(-1)[1] === 365, k);
    ok(`no jumps at ${w} wide`, jump < 120 && seen.every((x, i) => !i || x[1] >= seen[i - 1][1]), jump);
  }
  await b.close();
})();
