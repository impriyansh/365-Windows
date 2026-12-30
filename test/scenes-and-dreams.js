// Checks the views behind the building, the roof garden, the daily check-in and the dream wall.
const { FILE, ok } = require('./tools');
const { chromium } = require('playwright');
const fs = require('fs');
const zlib = require('zlib');
const PAGE = 'http://planner.test/';

// A real photo file to upload: a big picture of colored noise.
const photo = () => {
  const w = 1600,
    h = 1200,
    raw = Buffer.alloc((w * 3 + 1) * h);
  let r = 7;
  for (let i = 0; i < raw.length; i++) raw[i] = i % (w * 3 + 1) ? (r = (r * 16807) % 2147483647) & 255 : 0;
  const part = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]),
      out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const top = Buffer.alloc(13);
  top.writeUInt32BE(w, 0);
  top.writeUInt32BE(h, 4);
  top.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    part('IHDR', top),
    part('IDAT', zlib.deflateSync(raw, { level: 1 })),
    part('IEND', Buffer.alloc(0)),
  ]);
};
const day = hab => ({ top: [], ev: [], en: null, hab });

(async () => {
  const b = await chromium.launch();
  const open = async (data, before) => {
    const c = await b.newContext({
      viewport: { width: 1280, height: 800 },
      timezoneId: 'America/Los_Angeles',
      locale: 'en-US',
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    await c.route(PAGE + '**', r => r.fulfill({ path: FILE, contentType: 'text/html' }));
    if (data)
      await c.addInitScript(
        s => (localStorage['365-windows'] ||= s),
        JSON.stringify({ v: 1, at: 5, name: 'Sam', settled: true, met: 99, ...data }),
      );
    if (before) await c.addInitScript(before);
    const p = await c.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.clock.install({ time: new Date('2027-03-10T10:00:00-08:00') });
    await p.goto(PAGE);
    await p.clock.runFor(200);
    p.wait = (ms = 60) => p.clock.runFor(ms);
    p.saved = () => p.evaluate(() => JSON.parse(localStorage['365-windows']));
    p.nav = async h => {
      await p.click(`#nav a[href="#${h}"]`);
      await p.wait();
    };
    return p;
  };

  const scenes = async () => {
    const p = await open({ dreams: [] });
    ok('starts in the city', (await p.getAttribute('body', 'data-scene')) === '0' && (await p.isVisible('.sky .far')));
    for (const n of ['Cherry blossom', 'By the sea', 'Lantern night', 'Snow day']) {
      await p.click('.view');
      await p.wait();
      ok(n, (await p.textContent('.view')) === n && (await p.locator('#scene .view-art').count()) === 1);
      ok(n + ' hides the city', !(await p.isVisible('.sky .far')));
    }
    ok('the view is saved', (await p.saved()).scene === 4);
    await p.reload();
    await p.wait();
    ok('and still there later', (await p.textContent('.view')) === 'Snow day');
    await p.nav('wins');
    ok('the wins page keeps its night sky', !(await p.isVisible('#scene')) && (await p.isVisible('.sky .far')));
    await p.nav('building');
    await p.click('[data-act=decorate]');
    await p.fill('dialog [name=t]', 'The Maple');
    await p.click('dialog [data-act=scene] >> nth=0');
    ok('picking a view keeps the typed name', (await p.inputValue('dialog [name=t]')) === 'The Maple');
    ok('back to the city', (await p.getAttribute('body', 'data-scene')) === '0');
  };

  const garden = async () => {
    const days = {};
    for (let i = 1; i < 10; i++) days[`2027-02-0${i}`] = day({ a: 1, ...(i < 2 ? { b: 1 } : {}) });
    const p = await open({
      days,
      habits: [
        { id: 'a', n: 'Read <b>' },
        { id: 'b', n: 'Walk' },
        { id: 'c', n: 'Cook' },
      ],
    });
    ok('a plant for each habit', (await p.locator('.beds button').count()) === 3);
    await p.click('.beds button >> nth=0');
    await p.wait();
    const t = await p.locator('.pots small').allTextContents();
    ok(
      'plants say when they grow',
      t[0] === '12 more days until it grows' &&
        t[1] === '6 more days until it grows' &&
        t[2] === 'Keep it once and it sprouts',
      t,
    );
    ok('names stay text', (await p.textContent('.pots b >> nth=0')) === 'Read <b>');
    await p.click('.bulb[data-id=c][data-d="2027-03-10"]');
    await p.wait();
    ok('it sprouts on the first day', (await p.textContent('.pots small >> nth=2')) === '6 more days until it grows');
  };

  const checkIn = async () => {
    const p = await open({ dreams: [] });
    await p.nav('today');
    for (let i = 0; i < 3; i++) {
      await p.click('[data-act=pour]');
      await p.wait();
    }
    await p.click('[data-act=sip]');
    await p.wait();
    ok('two glasses', (await p.textContent('.drink .num')) === '2' && (await p.saved()).days['2027-03-10'].w === 2);
    await p.focus('[data-set=sleep]');
    await p.keyboard.press('ArrowRight');
    await p.wait();
    ok('sleep moves with the keys', (await p.textContent('#slept')) === '7 h 30 min', await p.textContent('#slept'));
    const r = await p.locator('.arc input').boundingBox();
    await p.mouse.move(r.x + r.width * 0.63, r.y + 20);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width - 8, r.y + r.height - 10);
    await p.mouse.up();
    await p.wait();
    ok('dragging the moon', (await p.saved()).days['2027-03-10'].sl === 12, (await p.saved()).days['2027-03-10']);
    await p.click('[data-act=feel] >> nth=3');
    await p.wait();
    ok('mood', (await p.saved()).days['2027-03-10'].mo === 4);
    await p.click('[data-act=feel] >> nth=3');
    await p.wait();
    ok('mood can be taken back', (await p.saved()).days['2027-03-10'].mo === undefined);
    await p.click('[data-act=day] >> nth=0');
    await p.wait();
    ok('yesterday has its own', (await p.textContent('.drink .num')) === '0' && (await p.isDisabled('[data-act=sip]')));
    await p.reload();
    await p.wait();
    ok(
      'kept after closing',
      (await p.saved()).days['2027-03-10'].w === 2 && (await p.textContent('.drink .num')) === '2',
    );
  };

  const dreams = async () => {
    const p = await open({ dreams: [] });
    await p.nav('dreams');
    await p.click('[data-act=wish] >> nth=1');
    await p.wait();
    ok('an idea goes up with one tap', (await p.textContent('.poster b')) === 'See the northern lights');
    await p.click('[data-act=newdream]');
    await p.setInputFiles('dialog [name=pic]', { name: 'a.png', mimeType: 'image/png', buffer: photo() });
    await p.waitForSelector('#preview img');
    await p.fill('dialog [name=t]', 'Kyoto <i>');
    await p.click('dialog .go');
    await p.wait();
    ok('my own photo is on the wall', (await p.locator('.poster img').count()) === 1);
    const size = await p.evaluate(() => Object.entries(localStorage).find(x => x[0].startsWith('365-pic-'))[1].length);
    ok('the photo is made small', size > 1000 && size < 130000, size);
    ok('the planner itself stays light', JSON.stringify(await p.saved()).length < 3000);
    await p.reload();
    await p.wait();
    ok(
      'photo kept after closing',
      (await p.locator('.poster img').count()) === 1 && (await p.textContent('.poster b >> nth=1')) === 'Kyoto <i>',
    );
    ok('the photo really shows', await p.evaluate(() => document.querySelector('.poster img').naturalWidth === 640));

    // A copy carries the photos along.
    await p.click('#openSettings');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('dialog [data-act=backup]')]);
    const text = fs.readFileSync(await file.path(), 'utf8');
    const q = await open();
    await q
      .click('#intro [data-act=restore]')
      .catch(() => q.evaluate(() => document.querySelector('[data-act=restore]').click()));
    await q.fill('dialog [name=text]', text);
    await q.click('dialog .go');
    await q.wait(400);
    await q.nav('dreams');
    ok('photos come along in a copy', (await q.locator('.poster img').count()) === 1);
    // A copy that someone tampered with.
    const bad = JSON.parse(text),
      it = bad.dreams[0].id;
    bad.dreams[0].art = '"><img src=x onerror=hacked=1>';
    bad.pics = { [it]: 'data:image/png;base64,AA" onerror="hacked=1' };
    await q.click('#openSettings');
    await q.click('dialog [data-act=restore]');
    await q.fill('dialog [name=text]', JSON.stringify(bad));
    await q.click('dialog .go');
    await q.wait(400);
    ok(
      'strange pictures are left out',
      !(await q.evaluate(() => window.hacked)) && (await q.locator('.poster svg').count()) >= 1,
    );

    // Stamping a dream is a win too.
    await p.click('[data-act=stamp] >> nth=0');
    await p.wait();
    let s = await p.saved();
    ok(
      'stamped',
      s.dreams[0].d && s.wins.length === 1 && s.wins[0].t === 'It came true: See the northern lights',
      s.wins,
    );
    await p.click('[data-act=stamp] >> nth=0');
    await p.wait();
    s = await p.saved();
    ok('the stamp comes off again', !s.dreams[0].d && s.wins.length === 0);

    // Taking a poster down can be undone, photo and all.
    await p.click('[data-act=dream] >> nth=1');
    await p.click('dialog [data-act=deldream]');
    await p.wait();
    ok('taken down', (await p.locator('.poster').count()) === 1);
    await p.click('[data-act=undo]');
    await p.wait();
    ok('undo brings the photo back', (await p.locator('.poster img').count()) === 1);
    await p.click('[data-act=dream] >> nth=1');
    await p.click('dialog [data-act=deldream]');
    await p.wait();
    await p.reload();
    await p.wait();
    ok(
      'old photos are cleared later',
      await p.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith('365-pic-'))),
    );

    // Looking at the example year never touches your own wall.
    await p.click('#openSettings');
    await p.click('dialog [data-act=peek]');
    await p.wait();
    await p.nav('dreams');
    await p.click('[data-act=dream] >> nth=0');
    await p.setInputFiles('dialog [name=pic]', { name: 'a.png', mimeType: 'image/png', buffer: photo() });
    await p.waitForSelector('#preview img');
    await p.click('dialog .go');
    await p.wait();
    ok(
      'example photos are not saved',
      await p.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith('365-pic-'))),
    );
  };

  const full = async () => {
    const p = await open(
      { dreams: Array.from({ length: 23 }, (_, i) => ({ id: 'd' + i, t: 'Dream ' + i, art: i % 8 })) },
      () => {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k.startsWith('365-pic-')) throw new DOMException('full', 'QuotaExceededError');
          return set.call(this, k, v);
        };
      },
    );
    await p.nav('dreams');
    await p.click('[data-act=newdream]');
    await p.setInputFiles('dialog [name=pic]', {
      name: 'note.png',
      mimeType: 'image/png',
      buffer: Buffer.from('not a picture'),
    });
    await p.waitForSelector('dialog .err');
    ok('a broken picture says so', (await p.textContent('dialog .err')).startsWith('That picture could not be opened'));
    await p.setInputFiles('dialog [name=pic]', { name: 'a.png', mimeType: 'image/png', buffer: photo() });
    await p.waitForSelector('#preview img');
    await p.fill('dialog [name=t]', 'One more');
    await p.click('dialog .go');
    await p.wait();
    ok('no room left says so', (await p.textContent('#toast')).startsWith('There is no room left'));
    await p.click('[data-act=newdream]');
    await p.wait();
    ok(
      'a full wall says so',
      (await p.textContent('#toast')).startsWith('The wall is full') && !(await p.isVisible('dialog')),
    );
  };

  await Promise.all([scenes(), garden(), checkIn(), dreams(), full()]);
  await b.close();
})().catch(e => {
  console.log(e.stack.slice(0, 900));
  process.exit(1);
});
