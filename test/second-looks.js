// Small traps a careful person found: the moon under a finger, photos, stamps, and a goal left in the example year.
const { FILE, ok } = require('./tools');
const { chromium } = require('playwright');
const DOT =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const DOT2 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => {
  const b = await chromium.launch();
  const open = async (data = {}, more = {}) => {
    const c = await b.newContext({
      timezoneId: 'America/Los_Angeles',
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
      ...more,
    });
    await c.route('http://planner.test/**', r => r.fulfill({ path: FILE, contentType: 'text/html' }));
    await c.addInitScript(
      d => localStorage.getItem('365-windows') || (d && localStorage.setItem('365-windows', JSON.stringify(d))),
      data && { v: 1, name: 'Sam', settled: true, moved: true, ...data },
    );
    return c;
  };
  const page = async (c, hash = '') => {
    const p = await c.newPage();
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.clock.setFixedTime(new Date('2027-03-10T18:00:00Z'));
    await p.goto('http://planner.test/' + hash);
    return p;
  };
  // The page saves and redraws a moment after a change.
  const saved = async p => {
    await p.waitForTimeout(150);
    return p.evaluate(() => JSON.parse(localStorage.getItem('365-windows')));
  };
  const slept = async p => (await saved(p)).days?.['2027-03-10']?.sl;

  // The moon itself is what you hold.
  const moon = async () => {
    const p = await page(await open(), '#today');
    const mid = async () => {
      const r = await p.locator('.grab').boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    await p.locator('.arc').scrollIntoViewIfNeeded();
    let [x, y] = await mid();
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 60, y + 30, { steps: 4 });
    await p.mouse.move(x, y, { steps: 4 });
    await p.mouse.up();
    ok('seven hours can be saved by dragging there and back', (await slept(p)) === 7, await slept(p));
    [x, y] = await mid();
    await p.mouse.move(x + 14, y + 10);
    await p.mouse.down();
    await p.mouse.up();
    ok('holding its edge does not move it', (await slept(p)) === 7, await slept(p));
    const t = await page(
      await open({}, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } }),
      '#today',
    );
    await t.tap('dialog .homestep [data-act=close]'); // the home screen offer
    await t.locator('.arc').scrollIntoViewIfNeeded();
    const r = await t.locator('.grab').boundingBox(),
      cdp = await t.context().newCDPSession(t),
      touch = (type, dx, dy) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x: r.x + 30 + dx, y: r.y + 30 + dy }],
        });
    await touch('touchStart', 0, 0);
    for (let i = 1; i <= 8; i++) await touch('touchMove', -i * 8, i * 4);
    await touch('touchEnd');
    ok('a finger drags the moon', (await slept(t)) < 5, await slept(t));
    // Every point on the arc must be easy to grab, so the grab spot has to sit on the drawn moon.
    const off = await t.evaluate(() => {
      const a = document.querySelector('.grab').getBoundingClientRect(),
        m = document.querySelector('#moon circle').getBoundingClientRect();
      return Math.hypot(a.x + a.width / 2 - m.x - m.width / 2, a.y + a.height / 2 - m.y - m.height / 2);
    });
    ok('the grab spot is on the moon', off < 3, off);
  };

  const photos = async () => {
    const dream = { id: 'd1', t: 'Kyoto', d: false, art: 0 };
    const c = await open({ dreams: [dream] }),
      p = await page(c, '#dreams');
    await p.evaluate(x => localStorage.setItem('365-pic-d1', x), DOT);
    await p.reload();
    // A second tab hears about a new photo.
    const q = await page(c, '#dreams');
    await p.evaluate(x => localStorage.setItem('365-pic-d1', x), DOT2);
    await q
      .waitForFunction(x => document.querySelector('.poster img')?.src === x, DOT2, { timeout: 3000 })
      .then(
        () => ok('the other tab shows the new photo', true),
        () => ok('the other tab shows the new photo', false),
      );
    await q.close();
    await p.reload();
    // An older copy comes back by mistake, and Undo brings the newer photo back too.
    await p.click('#openSettings');
    await p.click('[data-act=restore]');
    await p.fill('dialog textarea', JSON.stringify({ ...(await saved(p)), pics: { d1: DOT } }));
    await p.click('dialog .go');
    await p.waitForFunction(x => document.querySelector('.poster img')?.src === x, DOT);
    await p.click('#toast [data-act=undo]');
    await saved(p);
    ok('Undo brings back the photo as well', (await p.getAttribute('.poster img', 'src')) === DOT2);
    ok('and it is saved', (await p.evaluate(() => localStorage.getItem('365-pic-d1'))) === DOT2);
    // A slow photo holds the button until it is ready.
    await p.click('[data-act=newdream]');
    await p.fill('dialog [name=t]', 'Slow');
    await p.evaluate(() => {
      const real = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = async function () {
        await new Promise(r => (window.ready = r));
        return real.call(this);
      };
    });
    await p.setInputFiles('dialog [name=pic]', {
      name: 'a.png',
      mimeType: 'image/png',
      buffer: Buffer.from(DOT.split(',')[1], 'base64'),
    });
    ok('the button waits for the photo', await p.isDisabled('dialog .go'));
    await p.evaluate(() => window.ready());
    await p.waitForSelector('dialog .go:enabled');
    await p.click('dialog .go');
    ok('and then it is there', (await p.locator('.poster img').count()) === 2);
    // Touching a stamp by accident can be undone, date and all.
    await p.click('[data-act=stamp] >> nth=0');
    const win = (await saved(p)).wins;
    if (await p.isVisible('dialog')) await p.keyboard.press('Escape'); // someone may move in
    await p.mouse.move(2, 2);
    await p.clock.setFixedTime(new Date('2027-06-15T18:00:00Z'));
    await p.click('[data-act=stamp] >> nth=0');
    ok('the stamp comes off', !(await saved(p)).wins.length);
    await p.click('#toast [data-act=undo]');
    ok(
      'Undo keeps the day it came true',
      JSON.stringify((await saved(p)).wins) === JSON.stringify(win),
      (await saved(p)).wins,
    );
  };

  const halfGoals = async () => {
    const p = await page(await open(), '#goals'),
      add = () => p.locator('main [data-act=newgoal]:visible').first().click();
    await add();
    await p.fill('dialog [name=n]', 'Move to Lisbon');
    await p.click('dialog [aria-label=Close]');
    await p.click('main [data-act=idea] >> nth=0');
    await p.click('dialog [aria-label=Close]');
    await add();
    ok('looking at an idea keeps your goal', (await p.inputValue('dialog [name=n]')) === 'Move to Lisbon');
    await p.click('dialog [aria-label=Close]');
    // A goal from the example year must not follow you home.
    await p.click('#openSettings');
    await p.click('[data-act=peek]');
    await p.click('#nav a[href="#goals"]');
    await add();
    await p.fill('dialog [name=n]', 'From the example');
    await p.click('dialog [aria-label=Close]');
    await p.click('#openSettings');
    await p.click('[data-act=intro]');
    await p.click('[data-act=movein]');
    await p.click('#nav a[href="#goals"]');
    await add();
    ok('nothing follows from the example year', (await p.inputValue('dialog [name=n]')) === '');
  };

  const name = async () => {
    const p = await page(await open(null, { viewport: { width: 390, height: 844 } }));
    await p.click('#intro [data-act=peek]');
    await p.waitForSelector('#intro', { state: 'hidden' });
    await p.evaluate(() => scrollTo(0, 500));
    await p.locator('[data-act=mine]:visible').first().click();
    await p.fill('dialog [name=t]', 'Sam');
    await p.evaluate(() => scrollTo(0, 400));
    await p.click('dialog .go');
    ok('Home starts at the top after the name', (await p.evaluate(() => scrollY)) === 0);
  };

  const phone = async () => {
    const c = await open(
        { dreams: [{ id: 'd1', t: 'Kyoto', d: false, art: 0 }] },
        { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari' },
      ),
      p = await page(c);
    await p.click('#openSettings');
    await p.click('[data-act=phone]');
    ok('a wall of dreams is worth carrying over', (await p.locator('dialog [data-act=copystay]').count()) === 1);
  };
  const all = [moon(), photos(), halfGoals(), name(), phone()];
  await Promise.all(all);
  await b.close();
})();
