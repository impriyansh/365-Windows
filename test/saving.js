// Checks that a planner is saved, copied and brought back safely.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
const U = PAGE;

(async () => {
  const b = await chromium.launch();
  {
    const c = await b.newContext({ reducedMotion: 'reduce' }),
      p = await c.newPage();
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.goto(U);
    await p.click('[data-act=movein]');
    await p.click('[data-act=skipname]');
    for (const t of ['$9 lunch', 'win: a', 'milk', 'call mom tomorrow', 'x tomorrow 3pm']) {
      await p.fill('#quickText', t);
      await p.press('#quickText', 'Enter');
    }
    await p.waitForTimeout(100);
    await p.goto(U + '#goals');
    await p.click('main [data-act=newgoal]:visible >> nth=0');
    await p.fill('dialog [name=n]', 'Goal');
    for (const f of [0, () => p.fill('dialog [name=to]', '24'), () => p.click('[data-n=easy]'), 0, 0]) {
      if (f) await f();
      await p.click('dialog .go.grow');
    }
    await p.waitForTimeout(50);
    const a = await p.evaluate(() => localStorage['365-windows']);
    await p.reload();
    await p.waitForTimeout(200);
    ok('no intro second time', await p.isHidden('#intro'));
    ok('goal is back', await p.isVisible('text=0 of 24'));
    await p.fill('#quickText', 'again');
    await p.press('#quickText', 'Enter');
    const z = JSON.parse(await p.evaluate(() => localStorage['365-windows'])),
      y = JSON.parse(a);
    z.dump.pop();
    delete z.at;
    delete y.at;
    ok(
      'reload keeps every byte',
      JSON.stringify(z).split('').sort().join('') == JSON.stringify(y).split('').sort().join(''),
      [z, y],
    );
    const p2 = await c.newPage();
    await p2.goto(U + '#wins');
    await p2.fill('[data-k=win]', 'from tab two');
    await p2.click('[data-form=win] .go');
    await p.waitForTimeout(200);
    await p.goto(U + '#wins');
    ok('two tabs agree', (await p.locator('.star').count()) == 2);
  }
  // a stand-in for the Claude account store
  {
    const c = await b.newContext({ reducedMotion: 'reduce' });
    let cloud = null;
    const mk = async () => {
      const x = await b.newContext({ reducedMotion: 'reduce' });
      await x.exposeFunction('_get', () => cloud);
      await x.exposeFunction('_set', v => {
        cloud = v;
      });
      await x.addInitScript(() => {
        window.claude = {
          use: async n =>
            n == 'user'
              ? { id: async () => 'u1' }
              : n == 'db'
                ? {
                    doc: q => ({
                      set: v => _set(v),
                      onSnapshot: async f => {
                        f({ exists: false, metadata: { fromCache: true } });
                        await new Promise(r => setTimeout(r, 500));
                        const send = async () => {
                          const v = await _get();
                          f({ exists: !!v, data: () => v, metadata: { fromCache: false } });
                        };
                        await send();
                        window._send = send;
                      },
                    }),
                  }
                : null,
        };
      });
      return x.newPage();
    };
    const p = await mk();
    await p.goto(U);
    await p.click('[data-act=movein]');
    await p.click('[data-act=skipname]');
    await p.waitForTimeout(700);
    await p.fill('#quickText', 'win: laptop');
    await p.press('#quickText', 'Enter');
    await p.waitForTimeout(900);
    ok('sent to account', cloud && JSON.parse(cloud.json).wins.length == 1);
    const q = await mk();
    await q.goto(U);
    await q.click('[data-act=movein]');
    await q.click('[data-act=skipname]');
    await q.waitForTimeout(1500);
    ok(
      'new device gets it, never overwrites',
      JSON.parse(cloud.json).wins.length == 1 &&
        (await q.evaluate(() => JSON.parse(localStorage['365-windows']).wins.length)) == 1,
    );
    await q.fill('#quickText', 'win: phone');
    await q.press('#quickText', 'Enter');
    await q.waitForTimeout(900);
    await p.evaluate(() => _send());
    await p.waitForTimeout(100);
    ok('first device follows', (await p.evaluate(() => JSON.parse(localStorage['365-windows']).wins.length)) == 2);
  }
  await b.close();
})().catch(e => {
  console.log(e.message.slice(0, 500));
  process.exit(1);
});
