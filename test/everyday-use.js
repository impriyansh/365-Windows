// Uses every page the way a person would.
const { PAGE, ok } = require('./tools');
const { chromium } = require('playwright');
const U = PAGE;

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
    viewport: { width: 1440, height: 950 },
    timezoneId: 'America/Los_Angeles',
    reducedMotion: 'reduce',
  });
  const p = await c.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', e => console.log('PAGEERROR', e.stack.slice(0, 400)));
  await p.clock.install({ time: new Date('2026-12-29T13:10:00-08:00') });
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('365-windows')));
  const nav = async h => {
    await p.click(`#nav a[href="#${h}"]`);
    await p.clock.runFor(50);
  };
  const T = () => p.clock.runFor(30);
  await p.goto(U);
  await p.clock.runFor(300);
  await p.click('[data-act=movein]');
  await p.click('[data-act=skipname]');
  await T();
  ok(
    'moved in, countdown',
    (await p.textContent('.hello-top')).includes('Good afternoon') &&
      (await p.textContent('.lit h2')).includes('3 days until'),
  );
  ok('intro gone', await p.isHidden('#intro'));
  await p.screenshot({ path: 'own-building.png' });
  const Q = async t => {
    await p.fill('#quickText', t);
    const h = await p.textContent('#quickHint');
    await p.press('#quickText', 'Enter');
    await T();
    return h;
  };
  for (const [t, w] of [
    ['dentist friday 3pm', 'Fri, Jan 1 at 3 PM: dentist'],
    ['call mom tomorrow', 'Wed, Dec 30: call mom'],
    ['$12.50 lunch', 'Spent $12.50 on lunch'],
    ['win: finished the report', 'A star: finished the report'],
    ['buy batteries', 'Goes to Clear'],
    ['party jan 9 at 8', 'Sat, Jan 9 at 8 AM: party'],
    ['gym 7am', 'Wed, Dec 30 at 7 AM: gym'],
    ['standup 14:30 today', 'Tue, Dec 29 at 2:30 PM: standup'],
    ['5 jan passport', 'Tue, Jan 5: passport'],
    ['read 1984', 'Goes to Clear'],
    ['monitor setup', 'Goes to Clear'],
    ['feb 30 thing', 'Goes to Clear'],
    ['second hand shop sat', 'Sat, Jan 2: second hand shop'],
    ['<img src=x onerror=alert(1)>', 'Goes to Clear'],
  ]) {
    const h = await Q(t);
    ok('quick: ' + t, h.startsWith(w), h);
  }
  await nav('today');
  await p.screenshot({ path: 'own-today.png' });
  await p.fill('[data-k=top0]', 'Pay the bill');
  await p.click('.three li:nth-child(1) .tick');
  await T();
  ok(
    'type then tick keeps both',
    (await S()).days['2026-12-29'].top[0].d && (await S()).days['2026-12-29'].top[0].t == 'Pay the bill',
    await S(),
  );
  await p.click('.dump [data-act=plan]');
  await T();
  ok(
    'plan it',
    (await S()).days['2026-12-29'].ev.some(e => e.t == 'buy batteries'),
    (await S()).days,
  );
  ok('no html injection', (await p.locator('.dump img').count()) == 0);
  // drag note to day
  const n = await p.locator('.dump li').first().boundingBox(),
    hr = await p.locator('.hour[data-h="1080"]').boundingBox();
  await p.mouse.move(n.x + 30, n.y + 20);
  await p.mouse.down();
  await p.mouse.move(n.x - 50, n.y, { steps: 4 });
  await p.mouse.move(hr.x + 150, hr.y + 2, { steps: 6 });
  await p.mouse.up();
  await p.clock.runFor(100);
  ok(
    'drag note to 6 PM',
    (await S()).days['2026-12-29'].ev.some(e => e.t == 'read 1984' && e.h == 1080),
    (await S()).days['2026-12-29'].ev,
  );
  let e = await p.locator('.ev', { hasText: 'standup' }).boundingBox();
  await p.mouse.move(e.x + 60, e.y + 12);
  await p.mouse.down();
  await p.mouse.move(e.x + 60, e.y + 12 + 52, { steps: 5 });
  await p.mouse.up();
  await p.clock.runFor(100);
  ok(
    'drag event one hour',
    (await S()).days['2026-12-29'].ev.find(e => e.t == 'standup').h == 930,
    (await S()).days['2026-12-29'].ev,
  );
  ok('drag did not open box', !(await p.locator('dialog[open]').count()));
  e = await p.locator('.ev', { hasText: 'standup' }).boundingBox();
  await p.mouse.move(e.x + 60, e.y + e.height - 3);
  await p.mouse.down();
  await p.mouse.move(e.x + 60, e.y + e.height - 3 + 26, { steps: 5 });
  await p.mouse.up();
  await p.clock.runFor(100);
  ok(
    'stretch event',
    (await S()).days['2026-12-29'].ev.find(e => e.t == 'standup').len == 90,
    (await S()).days['2026-12-29'].ev,
  );
  await p.locator('.ev .name', { hasText: 'standup' }).click();
  await p.fill('dialog [name=d]', '2027-01-04');
  await p.click('dialog .go');
  await T();
  ok('move to another day', (await S()).days['2027-01-04']?.ev.length == 1);
  await p.locator('.hour[data-h="960"]').click({ position: { x: 20, y: 20 } });
  await p.fill('dialog [name=t]', 'Tea');
  await p.click('dialog .go');
  await T();
  ok(
    'tap hour adds',
    (await S()).days['2026-12-29'].ev.some(e => e.t == 'Tea' && e.h == 960),
  );
  await p.locator('.ev .name', { hasText: 'Tea' }).click();
  await p.click('[data-act=delev]');
  await T();
  await p.click('[data-act=undo]');
  await T();
  ok(
    'undo delete',
    (await S()).days['2026-12-29'].ev.some(e => e.t == 'Tea'),
  );
  await p.click('#timerGo');
  await p.clock.runFor(61000);
  ok('timer runs', /^(23:5|24:00)/.test(await p.textContent('#clock')), await p.textContent('#clock'));
  await nav('goals');
  ok('mini timer', await p.isVisible('#miniTimer'));
  const nx = async () => {
    await p.click('dialog .go.grow');
    await T();
  };
  const mk = async (n, f, t, u, feel = 'stretch') => {
    await p.locator('main [data-act=newgoal]:visible >> nth=0').click();
    await p.fill('dialog [name=n]', n);
    await nx();
    await p.fill('dialog [name=from]', f);
    await p.fill('dialog [name=to]', t);
    await p.fill('dialog [name=unit]', u);
    await nx();
    await p.click(`[data-act=smartfeel][data-n=${feel}]`);
    await nx();
    await p.fill('dialog [name=why]', 'I said so');
    await nx();
    await p.fill('dialog [name=act]', 'First move');
    const line = await p.textContent('.plan-line');
    await nx();
    return line;
  };
  let ln = await mk('Lose 12 lb', '180', '168', 'lb');
  ok('plan line', ln == 'Lose 12 lb, from 180 to 168 lb, by Dec 31, because I said so.', ln);
  ok('down goal', (await p.textContent('#pace')).includes('About 1 lb a month'), await p.textContent('#pace'));
  ok('five lights', (await p.locator('main .smart .on').count()) == 5);
  await p.locator('[data-act=bump]').first().click();
  await T();
  ok('bump down', (await S()).goals[0].now == 179);
  await p.click('[data-act=acttoday]');
  await T();
  ok(
    'move goes on today',
    (await S()).days['2026-12-29'].top.some(x => x.t == 'First move'),
  );
  // too much, then lower
  await p.locator('main [data-act=newgoal]:visible >> nth=0').click();
  await nx();
  ok('empty name refused', await p.isVisible('.err'));
  await p.click('[data-act=smartidea][data-n="1"]');
  await nx();
  await nx();
  const p1 = await p.textContent('.pace-line');
  await p.click('[data-n=much]');
  ok('too much offers help', await p.isVisible('dialog .tip'));
  await p.click('[data-act=smartless]');
  ok('offers less', (await p.textContent('.pace-line')) != p1);
  await p.click('[data-act=smartback]');
  ok(
    'name follows',
    (await p.textContent('.plan-line')).startsWith('Walk 225 miles'),
    await p.textContent('.plan-line'),
  );
  ok('went to 225', (await p.inputValue('dialog [name=to]')) == '225', await p.inputValue('dialog [name=to]'));
  await nx();
  await p.fill('dialog [name=by]', '2026-12-01');
  await nx();
  ok('past date refused', await p.isVisible('.err'));
  await p.fill('dialog [name=by]', '2027-02-20');
  await nx();
  await nx();
  await p.click('[data-act=smartby]');
  await nx();
  ok('second goal', (await S()).goals[1]?.to == 225 && (await S()).goals[1].by == '2027-03-31', (await S()).goals[1]);
  ok('nudge for missing why', (await p.textContent('.nudge')).includes('Why'));
  await p.click('.nudge button');
  await p.fill('dialog [name=why]', 'Fresh air');
  await nx();
  ok('why added', (await S()).goals[1].why == 'Fresh air');
  await p.fill('[data-set=goalname]', 'Walk 500 miles');
  await p.keyboard.press('Enter');
  await T();
  ok('renaming on the page moves the target', (await S()).goals[1].to === 500);
  await p.fill('[data-set=goalname]', 'Walk 225 miles');
  await p.keyboard.press('Enter');
  await T();
  ok('and back again', (await S()).goals[1].to === 225);
  // The five letters inside the pop-up jump to their question.
  const tab = async n => {
    await p.click(`dialog [data-act=smartgo][data-n="${n}"]`);
    await T();
  };
  await p.click('main [data-act=smart][data-n="0"]');
  await p.fill('dialog [name=n]', 'Walk far');
  await tab(3);
  ok('letters jump ahead', (await p.inputValue('dialog [name=why]')) === 'Fresh air');
  await p.fill('dialog [name=why]', 'Sea air');
  await tab(0);
  ok('and back, with what you typed', (await p.inputValue('dialog [name=n]')) === 'Walk far');
  await p.fill('dialog [name=n]', '');
  await tab(4);
  await nx();
  ok(
    'saving points at what is missing',
    (await p.textContent('.err')) === 'Give it a name first.' && (await p.isVisible('dialog [name=n]')),
  );
  await p.fill('dialog [name=n]', 'Walk 225 miles');
  await nx();
  ok('all changes saved', (await S()).goals[1].why === 'Sea air' && (await S()).goals[1].n === 'Walk 225 miles');
  await p.locator('main [data-act=newgoal]:visible >> nth=0').click();
  for (const [n, field] of [
    [4, 'act'],
    [3, 'why'],
    [2, 'by'],
    [1, 'to'],
    [0, 'n'],
  ]) {
    await tab(n);
    ok(`letter ${n + 1} opens on an empty goal`, await p.isVisible(`dialog [name=${field}]`));
  }
  await p.fill('dialog [name=n]', 'Draw 20 birds');
  await tab(1);
  await p.click('dialog [data-act=smarttype][data-n=steps]');
  await p.fill('dialog [name=steps]', 'Buy a pencil');
  await p.fill('dialog [name=steps]', '');
  await tab(4);
  await nx();
  ok(
    'finishing early goes to what is missing',
    (await p.textContent('.err')) === 'Add at least one step.' && (await p.isVisible('dialog [name=steps]')),
  );
  await p.keyboard.press('Escape');
  // Changing the number in the name changes the target too, and nothing makes you say how the pace feels.
  await p.locator('main [data-act=newgoal]:visible >> nth=0').click();
  await p.click('dialog .fresh'); // the goal closed just now is still here
  await p.click('[data-act=smartidea][data-n="1"]');
  await p.fill('dialog [name=n]', 'Walk 500 miles');
  await nx();
  ok('the target follows the name', (await p.inputValue('dialog [name=to]')) === '500');
  await nx();
  await nx();
  ok('no feeling needed for the next question', await p.isVisible('dialog [name=why]'));
  await tab(4);
  const on = async () => (await p.locator('dialog .smart .on b').allTextContents()).join('');
  ok('T lights up when you see the date', (await on()) === 'SMT', await on());
  await tab(3);
  await p.fill('dialog [name=why]', 'Fresh air');
  ok('R lights up while you type', (await on()) === 'SMRT', await on());
  ok('and its hint goes', !(await p.isVisible('dialog .lit-hint')));
  await tab(2);
  ok(
    'A says how to light it',
    (await p.textContent('dialog .lit-hint')) === 'Pick one, or write what will help, to light up the A.',
  );
  await p.click('dialog [data-n=much]');
  ok('too much leaves A gray', (await on()) === 'SMRT', await on());
  await p.click('dialog [data-n=easy]');
  ok('all five are lit', (await on()) === 'SMART', await on());
  await tab(3);
  await p.fill('dialog [name=why]', '');
  await tab(4);
  ok(
    'one number in the line',
    /Walk 500 miles, by /.test(await p.textContent('.plan-line')) && !/300/.test(await p.textContent('.plan-line')),
    await p.textContent('.plan-line'),
  );
  await tab(0);
  await p.click('dialog [data-act=smartgo][data-n="0"]');
  await p.keyboard.press('Escape');
  await T();
  let k = await p.locator('[data-drag=goal]').boundingBox();
  await p.mouse.move(k.x + 20, k.y + 20);
  await p.mouse.down();
  await p.mouse.move(k.x + 20, k.y - 60, { steps: 5 });
  await p.mouse.up();
  await p.clock.runFor(100);
  ok('drag target up', (await S()).goals[1].to > 225, (await S()).goals);
  await p.fill('[data-k=gnow]', '7');
  await p.press('[data-k=gnow]', 'Enter');
  await T();
  ok('goal number', (await S()).goals[1].now == 7);
  await p.locator('main [data-act=newgoal]:visible >> nth=0').click();
  await p.fill('dialog [name=n]', 'Trip');
  await nx();
  await p.click('dialog [data-n=steps]');
  await p.fill('dialog [name=steps]', 'a\nb\n\nc');
  await nx();
  await p.click('[data-n=easy]');
  await nx();
  await nx();
  await nx();
  ok('steps goal', (await S()).goals[2].steps.length == 3);
  await p.locator('.steps .tick').first().click();
  await T();
  ok('climb', (await S()).goals[2].steps[0].d);
  await p.click('main .smart button >> nth=1');
  await p.fill('dialog [name=steps]', 'a\nb\nd');
  await nx();
  ok('editing steps keeps ticks', (await S()).goals[2].steps[0].d && (await S()).goals[2].steps[2].t == 'd');
  await nav('today');
  await p.click('[data-act=undump] >> nth=0');
  await T();
  await nav('goals');
  await nav('habits');
  await p.screenshot({ path: 'own-habits0.png' });
  for (const h of ['Walk', 'Read']) {
    await p.fill('[data-k=habit]', h);
    await p.press('[data-k=habit]', 'Enter');
    await T();
  }
  ok('focus stays for next habit', (await p.evaluate(() => document.activeElement.dataset.k)) == 'habit');
  await p.locator('.bulb:not(:disabled)').last().click();
  await T();
  ok('bulb', Object.keys((await S()).days['2026-12-29'].hab).length == 1);
  ok('future bulbs off', (await p.locator('.bulb:disabled').count()) == 8, await p.locator('.bulb:disabled').count());
  await nav('money');
  await p.fill('[data-k=amt]', '40');
  await p.fill('[data-k=amtfor]', 'Tank');
  await p.locator('[data-act=kind]', { hasText: 'Saved' }).click();
  await T();
  await p.locator('[data-form=money] .go').click();
  await T();
  const m = (await S()).money.log;
  ok('save to tank keeps typing', m.at(-1).k == 'save' && m.at(-1).a == 40 && m.at(-1).t == 'Tank', m);
  ok('left', (await p.textContent('#leftNow')) == '$1,987.50', await p.textContent('#leftNow'));
  await nav('wins');
  await p.fill('[data-k=win]', 'Made the bed');
  await p.click('[data-form=win] .go');
  await T();
  ok('win', (await S()).wins.length == 2);
  await p.locator('.star').first().click();
  ok('read win', await p.isVisible('.quote'));
  await p.click('dialog .go');
  // backup and restore
  const bk = JSON.stringify(await S());
  await p.click('#openSettings');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=backup]')]);
  ok('download name', dl.suggestedFilename() == '365-windows-2026-12-29.json');
  ok('settings closes after a copy', !(await p.locator('dialog[open]').count()));
  await p.click('#openSettings');
  await p.click('[data-act=wipe]');
  await p.click('[data-act=wipeyes]');
  await T();
  ok('wiped', (await S()).wins.length == 0);
  await p.click('#openSettings');
  await p.click('[data-act=restore]');
  await p.fill('dialog [name=text]', 'junk');
  await p.click('dialog .go');
  await p.clock.runFor(50);
  ok('bad copy refused', await p.isVisible('.err'));
  await p.fill('dialog [name=text]', bk);
  await p.click('dialog .go');
  await p.clock.runFor(50);
  await T();
  ok('restored', (await S()).wins.length == 2 && (await S()).goals.length == 3);
  await p.click('#openSettings');
  await p.click('[data-act=peek]');
  await T();
  ok('example shown', await p.isVisible('#example'));
  await nav('wins');
  await p.fill('[data-k=win]', 'x');
  await p.click('[data-form=win] .go');
  await T();
  ok('example never saved', (await S()).wins.length == 2);
  await p.click('[data-act=mine]');
  await T();
  ok('back to mine', !(await p.isVisible('#example')));
  await p.reload();
  await p.clock.runFor(100);
  ok('no intro second time', await p.isHidden('#intro'));
  await p.clock.setFixedTime(new Date('2027-01-01T10:00:00-08:00'));
  await p.reload();
  ok('new year', (await p.textContent('.lit h2')).includes('Light the first'));
  await p.screenshot({ path: 'own-ny.png' });
  await b.close();
})().catch(e => {
  console.log(e.message.slice(0, 600));
  process.exit(1);
});
