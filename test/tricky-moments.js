// Checks the moments that are easy to get wrong: midnight, undo, two tabs, repeating plans and half-typed text.
const { FILE, ok } = require('./tools');
const { chromium } = require('playwright');
// A made-up web address. Tabs only share what they save when the page comes from a website, like the real one does.
const PAGE = 'http://planner.test/';

const empty = {
  v: 1,
  at: 5,
  cur: '$',
  monday: true,
  name: 'Sam',
  settled: true,
  days: {},
  dump: [],
  goals: [],
  habits: [],
  wins: [],
  money: { budget: 2000, tank: { name: 'R', goal: 1000 }, log: [] },
};
const top = t => ({ top: [{ t, d: false }], ev: [], en: null, hab: {} });

(async () => {
  const b = await chromium.launch();
  // Opens the planner at a chosen time with chosen data.
  const start = async (time, data = {}, more = {}, before) => {
    const c = await b.newContext({
      viewport: { width: 1440, height: 950 },
      timezoneId: 'America/Los_Angeles',
      locale: 'en-US',
      reducedMotion: 'reduce',
      ...more,
    });
    await c.route(PAGE + '**', r => r.fulfill({ path: FILE, contentType: 'text/html' }));
    if (before) await c.addInitScript(before);
    else
      await c.addInitScript(
        s => {
          localStorage['365-windows'] ||= s; // there before the page starts
        },
        JSON.stringify({ ...empty, ...data }),
      );
    const p = await c.newPage();
    p.setDefaultTimeout(4000);
    p.on('pageerror', e => ok('no page errors', false, e.message));
    await p.clock.install({ time: new Date(time) });
    await p.goto(PAGE);
    await p.clock.runFor(700);
    p.wait = (ms = 60) => p.clock.runFor(ms);
    p.saved = () => p.evaluate(() => JSON.parse(localStorage['365-windows']));
    p.nav = async h => {
      await p.click(`#nav a[href="#${h}"]`);
      await p.wait();
    };
    p.add = async t => {
      await p.fill('#quickText', t);
      const hint = await p.textContent('#quickHint');
      await p.fill('#quickText', '');
      return hint;
    };
    return p;
  };

  const midnight = async () => {
    const p = await start('2027-01-31T23:58:00-08:00', { days: { '2027-02-01': top('Dentist') } });
    await p.nav('money');
    ok('money starts in January', (await p.textContent('h1')) === 'January money');
    await p.nav('today');
    await p.click('[data-k=top0]');
    await p.keyboard.type('Pay bill');
    await p.clock.fastForward(3 * 60000);
    await p.wait(700);
    await p.keyboard.press('Enter');
    await p.wait();
    let s = await p.saved();
    ok('text goes to the day it was typed on', s.days['2027-01-31'].top[0].t === 'Pay bill', s.days);
    ok('the next day is left alone', s.days['2027-02-01'].top[0].t === 'Dentist');
    await p.click('h1');
    await p.wait(700);
    ok('then the page moves on', (await p.textContent('h1')) === 'Monday, February 1', await p.textContent('h1'));
    await p.nav('money');
    ok('money moves on too', (await p.textContent('h1')) === 'February money', await p.textContent('h1'));
    await p.nav('building');
    await p.click('#quickText');
    await p.clock.fastForward(24 * 3600000);
    await p.wait(700);
    ok('the add box does not hold back the new day', await p.isVisible('text=Tue, Feb 2'));
  };

  const undo = async () => {
    const p = await start('2027-01-04T10:00:00-08:00', {
      dump: [
        { id: 'a', t: 'old note' },
        { id: 'b', t: 'keep' },
      ],
    });
    await p.nav('today');
    await p.click('[data-act=undump][data-id=a]');
    await p.wait();
    await p.fill('[data-k=top0]', 'Call the bank');
    await p.fill('[data-k=dump]', 'new note');
    await p.press('[data-k=dump]', 'Enter');
    await p.wait();
    await p.click('[data-act=undo]');
    await p.wait();
    const s = await p.saved();
    ok('undo keeps what came after', s.days['2027-01-04'].top[0].t === 'Call the bank', s.days);
    ok('undo puts back the note', s.dump.map(x => x.t).join() === 'old note,keep,new note', s.dump);
    await p.click('#openSettings');
    await p.click('[data-act=wipe]');
    await p.click('[data-act=wipeyes]');
    await p.wait();
    ok('start over clears it', (await p.saved()).dump.length === 0);
    await p.click('[data-act=undo]');
    await p.wait();
    const z = await p.saved();
    ok('undo brings it all back', z.dump.length === 3 && z.days['2027-01-04'].top[0].t === 'Call the bank', z);
  };

  const tabs = async () => {
    const p = await start('2027-01-04T10:00:00-08:00'),
      q = await p.context().newPage();
    await p.click('#openSettings');
    await p.click('[data-act=peek]');
    await p.wait();
    await q.goto(PAGE);
    await q.fill('#quickText', 'win: from tab two');
    await q.click('#quick .go');
    await q.waitForTimeout(300);
    await p.wait(300);
    await p.click('#example button');
    await p.wait();
    await p.fill('#quickText', 'milk');
    await p.click('#quick .go');
    await p.wait();
    const s = await p.saved();
    ok('two tabs keep both changes', s.wins.length === 1 && s.dump.length === 1, s);
  };

  const gym = { id: 'g', t: 'Gym', h: 1020, len: 60, k: 'week', from: '2027-01-04' };
  const names = (s, k) => (s.days[k]?.ev || []).map(e => e.t).join();
  const openDay = async (p, m, d) => {
    await p.nav('building');
    await p.click(`[data-act=floor][data-m="${m}"]`);
    await p.click(`dialog [data-d="${d}"]`);
    await p.wait();
    await p.click('.ev .name');
  };
  const repeats = async () => {
    let p = await start('2027-01-04T10:00:00-08:00', { rep: [gym] });
    await p.click('[data-act=floor][data-m="1"]');
    ok('the calendar shows repeats ahead of time', (await p.locator('dialog .cal [data-d] i').count()) === 4);
    await p.keyboard.press('Escape');
    await openDay(p, 2, '2027-03-01');
    await p.click('[data-act=delall]');
    await p.wait();
    let s = await p.saved();
    ok('days before stay', names(s, '2027-01-11') === 'Gym' && names(s, '2027-02-22') === 'Gym', s.days);
    ok('days after are free', !names(s, '2027-03-01') && s.rep.length === 0);

    p = await start('2027-01-04T10:00:00-08:00', { rep: [gym] });
    await openDay(p, 2, '2027-03-01');
    await p.fill('dialog [name=t]', 'Swim');
    await p.click('dialog .go');
    await p.wait();
    s = await p.saved();
    ok('a new name starts on that day', names(s, '2027-01-11') === 'Gym' && names(s, '2027-03-01') === 'Swim');

    p = await start('2027-01-04T10:00:00-08:00', { rep: [gym] });
    await openDay(p, 0, '2027-01-11');
    await p.fill('dialog [name=d]', '2027-01-12');
    await p.click('dialog .go');
    await p.wait();
    for (const [d, want] of [
      ['2027-01-04', 1],
      ['2027-01-11', 0],
      ['2027-01-12', 1],
      ['2027-01-18', 0],
      ['2027-01-19', 1],
    ]) {
      await p.nav('building');
      await p.click('[data-act=floor][data-m="0"]');
      await p.click(`dialog [data-d="${d}"]`);
      await p.wait();
      ok(`moved to Tuesdays, ${d}`, (await p.locator('.ev').count()) === want, await p.locator('.ev').count());
    }
  };

  const typing = async () => {
    const p = await start('2026-12-29T10:00:00-08:00');
    await p.nav('today');
    await p.fill('[data-k=dump]', 'half a thought');
    await p.click('[data-act=timerset][data-n="50"]');
    await p.wait();
    ok('half-typed text stays', (await p.inputValue('[data-k=dump]')) === 'half a thought');
    await p.fill('[data-k=top0]', 'Walk');
    await p.press('[data-k=top0]', 'Enter');
    await p.wait();
    await p.focus('.three .tick >> nth=0');
    await p.keyboard.press('Space');
    await p.wait();
    ok(
      'keyboard focus stays on the tick',
      await p.evaluate(() => document.activeElement.matches('.three .tick[aria-pressed=true]')),
    );

    await p.nav('building');
    await p.click('[data-act=decorate]');
    await p.fill('dialog [name=t]', 'The Maple');
    await p.click('[data-act=paint][data-n="2"]');
    await p.click('dialog .go');
    await p.wait();
    ok('paint keeps the typed name', (await p.textContent('.sign')) === 'The Maple');

    await p.nav('today');
    await p.click('.hour >> nth=14');
    await p.fill('dialog [name=t]', 'Long title');
    const r = await p.locator('dialog').boundingBox();
    await p.mouse.click(r.x + 9, r.y + r.height / 2);
    ok('the white edge does not close a box', (await p.inputValue('dialog [name=t]')) === 'Long title');
    await p.mouse.click(r.x - 40, r.y + r.height / 2);
    ok('the dark area does', !(await p.locator('dialog[open]').count()));

    await p.nav('goals');
    await p.click('[data-act=idea] >> nth=0');
    await p.click('dialog .go');
    await p.focus('dialog [name=to]');
    await p.keyboard.press('End');
    for (const k of ['Backspace', 'Backspace', '3', '0']) await p.keyboard.press(k);
    ok('goal name while typing', (await p.textContent('.plan-line')).startsWith('Read 30 books'));
    await p.click('dialog .go');
    await p.click('dialog [data-n=easy]');
    for (let i = 0; i < 3; i++) await p.click('dialog .go');
    await p.wait();
    const g = (await p.saved()).goals[0];
    ok('goal name when done', g.n === 'Read 30 books' && g.to === 30, g);
    await p.fill('[data-k=gfrom]', '40');
    await p.press('[data-k=gfrom]', 'Enter');
    await p.wait();
    ok('a new start is not a finish', !(await p.isVisible('text=You made it')));
  };

  const words = async () => {
    const p = await start('2027-01-05T10:00:00-08:00');
    for (const [t, want] of [
      ['dinner tonight at 8', 'Tue, Jan 5 at 8 PM: dinner'],
      ['dentist friday at 2', 'Fri, Jan 8 at 2 PM: dentist'],
      ['dentist friday 2:30', 'Fri, Jan 8 at 2:30 PM: dentist'],
      ['run friday 07:30', 'Fri, Jan 8 at 7:30 AM: run'],
      ['call friday 14:15', 'Fri, Jan 8 at 2:15 PM: call'],
      ['gym friday 7am', 'Fri, Jan 8 at 7 AM: gym'],
      ['party march 5', 'Fri, Mar 5: party'],
      ['party 5 sept', 'Sun, Sep 5: party'],
      ['read 2 novels', 'Goes to Clear your head. Add a day or time to plan it.'],
      ['send 5 marketing emails', 'Goes to Clear your head. Add a day or time to plan it.'],
      ['€12,50 lunch', 'Spent $12.50 on lunch'],
      ['$1,250 rent', 'Spent $1,250 on rent'],
    ]) {
      const got = await p.add(t);
      ok(`"${t}"`, got === want, got);
    }
  };

  const safe = async () => {
    const bad = '<img src=x onerror="window.hacked=1">';
    const p = await start('2027-01-05T10:00:00-08:00', {
      cur: '<b>',
      goals: [{ id: bad, n: bad, type: 'num', from: 0, now: 1, to: 90, unit: '<u>x</u>', why: bad, act: bad, by: '' }],
      habits: [{ id: 'h', n: bad }],
      days: { '2027-01-05': { ...top(bad), hab: { h: 1, gone: 1 } } },
      wins: [{ id: bad, d: '2027-01-05', t: 'https://example.com/' + 'x'.repeat(250) }],
    });
    for (const h of ['building', 'today', 'goals', 'habits', 'money', 'wins']) {
      await p.nav(h);
      const o = await p.evaluate(() => ({
        hacked: window.hacked,
        tags: document.querySelectorAll('#main u, #main img').length,
        wide: [...document.querySelectorAll('#main .card')].some(e => e.scrollWidth > e.clientWidth + 1),
      }));
      ok(`strange text is only text, ${h}`, !o.hacked && !o.tags && !o.wide, o);
    }
    const s = await start(
      '2027-01-05T10:00:00-08:00',
      {},
      { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } },
      () => {
        const no = () => {
          throw new DOMException('Access is denied for this document', 'SecurityError');
        };
        for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get: no });
      },
    );
    await s.tap('dialog .row [data-act=close]'); // the home screen offer
    await s.tap('[data-act=movein]');
    await s.tap('[data-act=skipname]');
    await s.wait(500);
    ok('opens when saving is blocked', await s.isVisible('.house'));
  };

  await Promise.all([midnight(), undo(), tabs(), repeats(), typing(), words(), safe()]);
  await b.close();
})().catch(e => {
  console.log(e.stack.slice(0, 900));
  process.exit(1);
});
