// Checks the public site on a phone: install steps, sharing a copy, and opening without internet.
const { SITE, ok } = require('./tools');
const { chromium, devices } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  R = SITE;
let up = true;
const ty = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
const sv = http
  .createServer((q, s) => {
    if (!up) return q.socket.destroy();
    const f = q.url.split('?')[0] == '/' ? 'index.html' : q.url.slice(1);
    if (!fs.existsSync(R + f)) {
      s.writeHead(404);
      return s.end();
    }
    s.writeHead(200, { 'content-type': ty[f.split('.').pop()] });
    s.end(fs.readFileSync(R + f));
  })
  .listen(8123);
(async () => {
  const b = await chromium.launch(),
    U = 'http://localhost:8123/';
  const mk = async (o, init) => {
    const c = await b.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce', ...o });
    if (init) await c.addInitScript(init);
    const p = await c.newPage();
    await p.clock.setFixedTime(new Date('2026-12-29T18:00:00Z')); // before the year starts, so no neighbor pops up
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => ok('no page errors', false, e.message));
    p.on('console', m => m.type() == 'error' && console.log('con', m.text()));
    return p;
  };
  const clip = () => {
    window.__c = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async t => {
          window.__c = t;
        },
      },
    });
    navigator.canShare = () => true;
    navigator.share = async d => {
      window.__s = await d.files[0].text();
      window.__n = d.files[0].name;
    };
  };
  let p = await mk({}, clip);
  await p.goto(U);
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'q0.png' });
  await p.tap('[data-act=movein]');
  await p.tap('[data-act=skipname]');
  await p.waitForTimeout(500);
  await p.tap('main [data-act=phone]');
  await p.waitForTimeout(200);
  ok('iPhone sees steps after moving in', (await p.textContent('dialog')).includes('Add to Home Screen'));
  ok('no copy step when empty', !(await p.textContent('dialog')).includes('Copy my planner'));
  await p.tap('dialog [data-act=close]');
  await p.fill('#quickText', 'win: phone win');
  await p.tap('#quick .go');
  await p.tap('#openSettings');
  await p.screenshot({ path: 'q1.png' });
  await p.tap('dialog [data-act=phone]');
  await p.screenshot({ path: 'q2.png' });
  await p.tap('[data-act=copystay]');
  const t = await p.evaluate(() => __c);
  ok('copied', t.includes('phone win'));
  await p.tap('dialog [data-act=close]');
  await p.tap('#openSettings');
  await p.tap('[data-act=backup]');
  await p.waitForTimeout(200);
  ok('share sheet gets the file', await p.evaluate(() => __s.includes('phone win') && __n.endsWith('.txt')));
  await p.tap('#openSettings');
  ok('shows last copy', (await p.textContent('dialog')).includes('Last copy'));
  // the new home screen app starts empty
  let q = await mk({}, () => Object.defineProperty(navigator, 'standalone', { value: true }));
  await q.goto(U);
  await q.tap('#haveCopy');
  await q.fill('[name=text]', t);
  await q.tap('dialog .go');
  await q.waitForTimeout(400);
  ok(
    'pasted into new app',
    (await q.isHidden('#intro')) &&
      (await q.evaluate(() => JSON.parse(localStorage['365-windows']).wins[0].t)) == 'phone win',
  );
  await q.tap('#openSettings');
  ok('no install button once installed', (await q.locator('[data-act=phone]').count()) == 0);
  await q.reload();
  ok('still there after reload', await q.isHidden('#intro'));
  // offline
  await q.waitForFunction(() => navigator.serviceWorker.controller);
  up = false;
  await q.reload();
  ok('opens offline', await q.isVisible('.house'));
  up = true;
  // reminder
  await q.evaluate(() => {
    const s = JSON.parse(localStorage['365-windows']);
    s.days['2026-12-01'] = { top: [{ t: 'x', d: true }], ev: [], en: null, hab: {} };
    localStorage['365-windows'] = JSON.stringify(s);
  });
  await q.reload();
  ok('asks for a copy after two weeks', await q.isVisible('text=Time to save a copy'));
  let i = await mk({ userAgent: devices['iPhone 13'].userAgent + ' Instagram 400.0' });
  await i.goto(U);
  ok('Instagram note', await i.isVisible('#inapp'));
  await i.screenshot({ path: 'q3.png' });
  let a = await mk({ ...devices['Pixel 7'] });
  await a.goto(U);
  await a.tap('[data-act=movein]');
  await a.tap('[data-act=skipname]');
  await a.waitForTimeout(400);
  await a.tap('main [data-act=phone]');
  await a.waitForTimeout(200);
  ok('Android steps', (await a.textContent('dialog')).includes('Install'));
  await a.screenshot({ path: 'q4.png' });
  await a.evaluate(() => {
    const e = new Event('beforeinstallprompt');
    e.prompt = async () => {
      window.__p = 1;
    };
    dispatchEvent(e);
  });
  await a.tap('dialog [data-act=close]');
  await a.tap('#openSettings');
  await a.tap('dialog [data-act=phone]');
  await a.tap('[data-act=install]');
  ok('one tap install', await a.evaluate(() => window.__p == 1));
  let d = await mk({
    viewport: { width: 1300, height: 800 },
    isMobile: false,
    hasTouch: false,
    userAgent: 'Mozilla/5.0 Chrome/140',
  });
  await d.goto(U);
  await d.click('[data-act=movein]');
  await d.click('[data-act=skipname]');
  await d.waitForTimeout(400);
  ok('laptop not nagged', !(await d.locator('dialog[open]').count()));
  const cdp = await a.context().newCDPSession(a);
  const m = await cdp.send('Page.getInstallabilityErrors');
  ok('Chrome says installable', m.installabilityErrors.filter(e => e.errorId != 'in-incognito').length == 0, m);
  await b.close();
  sv.close();
  process.exit();
})().catch(e => {
  console.log(e.message.slice(0, 600));
  process.exit(1);
});
