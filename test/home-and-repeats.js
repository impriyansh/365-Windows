// Checks the greeting, repeating plans, unfinished things and the share picture.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
const U = PAGE;

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
      viewport: { width: 1440, height: 950 },
      timezoneId: 'America/Los_Angeles',
      reducedMotion: 'reduce',
      locale: 'en-US',
    }),
    p = await c.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', e => ok('no page errors', false, e.message));
  await p.clock.install({ time: new Date('2027-01-04T09:10:00-08:00') });
  const T = () => p.clock.runFor(60),
    S = () => p.evaluate(() => JSON.parse(localStorage['365-windows']));
  const nav = async h => {
    await p.click(`#nav a[href="#${h}"]`);
    await T();
  };
  // Coming in through the example year asks for a name once too.
  const guest = async () => {
    const q = await (await b.newContext({ reducedMotion: 'reduce', locale: 'en-US' })).newPage();
    q.setDefaultTimeout(4000);
    q.on('pageerror', e => ok('no page errors', false, e.message));
    await q.clock.install({ time: new Date('2027-01-04T09:10:00-08:00') });
    await q.goto(U);
    await q.clock.runFor(200);
    await q.click('#intro [data-act=peek]');
    await q.clock.runFor(1500);
    await q.click('[data-act=mine]');
    await q.clock.runFor(60);
    return q;
  };
  const g = await guest();
  ok('Start mine asks for a name', await g.isVisible('dialog [data-form=name]'));
  await g.fill('dialog [name=t]', 'Ana');
  await g.click('dialog .go');
  await g.clock.runFor(60);
  ok('and greets by it', (await g.textContent('main h1')).endsWith(', Ana'), await g.textContent('main h1'));
  await g.reload();
  await g.clock.runFor(200);
  ok('name is kept', (await g.textContent('main h1')).endsWith(', Ana'));
  const h = await guest();
  await h.click('dialog [data-act=skipname]');
  ok('skipping works too', !(await h.isVisible('dialog')) && (await h.isVisible('main h1')));
  await h.click('#openSettings');
  await h.click('dialog [data-act=peek]');
  await h.clock.runFor(60);
  await h.click('[data-act=mine]');
  await h.clock.runFor(60);
  ok('it asks only once', !(await h.isVisible('dialog')));
  await p.goto(U);
  await p.clock.runFor(200);
  await p.click('[data-act=movein]');
  await p.fill('dialog [name=t]', 'Pri <i>');
  await p.click('dialog .go');
  await T();
  ok('greets by name', (await p.textContent('main h1')) == 'Good morning, Pri <i>', await p.textContent('main h1'));
  ok('Sunday start in the US', (await S()).monday === false);
  ok('settle card', (await p.locator('.settle button').count()) == 4);
  await p.click('.settle [data-act=decorate]');
  await p.fill('dialog [name=t]', 'The Maple');
  await p.click('dialog .go');
  await T();
  await p.click('.settle [data-p=habits]');
  await T();
  await p.click('[data-act=habitidea] >> nth=1');
  await T();
  ok('habit idea', (await S()).habits.length == 1);
  await nav('goals');
  await p.click('[data-act=idea] >> nth=0');
  for (const f of [0, 0, 'easy', 0, 0]) {
    if (f) await p.click(`dialog [data-n=${f}]`);
    await p.click('dialog .go.grow');
    await T();
  }
  await nav('building');
  await p.screenshot({ path: 'z1.png', fullPage: true });
  await p.fill('#quickText', 'win: moved in');
  await p.press('#quickText', 'Enter');
  await p.clock.runFor(200);
  ok('settled', (await S()).settled && (await p.locator('.settle').count()) == 0);
  ok('week card', (await p.locator('.seven').count()) == 1);
  if (await p.locator('dialog[open]').count()) await p.click('dialog .go');
  // repeats
  await nav('today');
  await p.locator('.hour[data-h="600"]').click({ position: { x: 20, y: 20 } });
  await p.fill('dialog [name=t]', 'Gym');
  await p.selectOption('[name=rep]', 'week');
  await p.click('dialog .go');
  await T();
  const next = async n => {
    for (let i = 0; i < n; i++) {
      await p.click('[data-act=day][data-n="1"]');
      await T();
    }
  };
  const has = async t => p.locator('.ev', { hasText: t }).count();
  await next(1);
  ok('not next day', (await has('Gym')) == 0);
  await next(6);
  ok('next Monday', (await has('Gym')) == 1);
  await p.locator('.ev .name').click();
  await p.fill('dialog [name=t]', 'Swim');
  await p.click('dialog .go');
  await T();
  await next(7);
  ok('coming ones changed', (await has('Swim')) == 1);
  await p.locator('.ev .name').click();
  await p.fill('dialog [name=t]', 'Once');
  await p.uncheck('[name=all]');
  await p.click('dialog .go');
  await T();
  await next(7);
  ok('just one changed', (await has('Swim')) == 1);
  await p.locator('.ev .name').click();
  await p.click('[data-act=delev]');
  await T();
  await next(1);
  await p.click('[data-act=day][data-n="-1"]');
  await T();
  ok('deleted one stays gone', (await has('Swim')) == 0);
  await next(7);
  ok('rest stay', (await has('Swim')) == 1);
  await p.locator('.ev .name').click();
  await p.click('[data-act=delall]');
  await T();
  await next(7);
  ok('all coming gone', (await has('Swim')) == 0);
  await p.click('[data-act=goday]');
  await T();
  ok('first one kept', (await has('Gym')) == 1);
  await p.locator('.hour[data-h="780"]').click({ position: { x: 20, y: 20 } });
  await p.fill('dialog [name=t]', 'Lunch');
  await p.selectOption('[name=rep]', 'day');
  await p.click('dialog .go');
  await T();
  await next(1);
  ok('daily', (await has('Lunch')) == 1);
  await p.locator('.ev .name').click();
  await p.selectOption('[name=rep]', 'work');
  await p.click('dialog .go');
  await T();
  await next(4);
  ok('no Saturday', (await has('Lunch')) == 0);
  await next(2);
  ok('Monday', (await has('Lunch')) == 1, await S());
  await p.reload();
  await T();
  ok('repeats survive reload', (await S()).rep.length == 1);
  // leftovers
  await p.click('#nav a[href="#today"]');
  await T();
  await p.fill('[data-k=top0]', 'Call bank');
  await p.fill('[data-k=top1]', 'Laundry');
  await p.click('.three .tick >> nth=1');
  await T();
  await p.clock.setSystemTime(new Date('2027-01-05T08:00:00-08:00'));
  await p.clock.runFor(1200);
  ok('midnight moves on', (await p.textContent('main h1')).includes('January 5'), await p.textContent('main h1'));
  ok('offers leftovers', (await p.textContent('.over')).includes('Left from yesterday: Call bank'));
  await p.screenshot({ path: 'z2.png' });
  await p.click('[data-act=bring]');
  await T();
  const s = await S();
  ok(
    'moved',
    s.days['2027-01-05'].top[0].t == 'Call bank' &&
      s.days['2027-01-04'].top[0].t == '' &&
      s.days['2027-01-04'].top[1].d,
  );
  await nav('building');
  await p.click('.floor button >> nth=11');
  ok('plan dots', (await p.locator('.cal button i').count()) > 2);
  await p.screenshot({ path: 'z3.png' });
  await p.click('dialog .x');
  await p.click('#openSettings');
  await p.click('[data-act=peek]');
  await T();
  await p.screenshot({ path: 'z4.png', fullPage: true });
  await p.click('[data-act=card]');
  await p.waitForSelector('.card-pic');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=savecard]')]);
  await d.saveAs('post.png');
  ok('picture saved', true);
  await b.close();
})().catch(e => {
  console.log(e.message.slice(0, 700));
  process.exit(1);
});
