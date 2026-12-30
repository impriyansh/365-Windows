/* ---------- The goal builder: five questions, one at a time ---------- */
let W = null;
let halfGoal = null; // a new goal that was closed halfway, so nothing typed gets lost
const lessOf = w => {
  const n = +w.from + (w.to - w.from) * 0.75;
  return Math.abs(w.to - w.from) >= 8 ? Math.round(n) : Math.round(n * 10) / 10;
};
// Turns what has been typed so far into a goal the sums above can use.
const asGoal = w => ({
  ...w,
  now: w.edit ? w.now : +w.from || 0,
  from: +w.from || 0,
  to: w.to === '' ? +w.from || 0 : +w.to || 0, // an empty box is no target yet, not zero
  by: w.by,
  steps: String(w.steps || '')
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean)
    .map(t => (w.had || []).find(s => s.t === t) || { id: id(), t, d: false }),
});
function startSmart(from) {
  const t = today(),
    base = t < YEAR + '-01-01' ? YEAR + '-01-01' : t;
  W = {
    at: 0,
    n: '',
    ...BLANK,
    why: '',
    help: '',
    feel: '',
    by: base < YEAR + '-11-01' ? YEAR + '-12-31' : shift(base, 90),
    on: base,
    ...from,
  };
  smartBox();
}
// Reads the numbers in a goal's name. "1,500" is fifteen hundred and "2,5" is two and a half.
const NUM = /\d[\d,]*(\.\d+)?/g;
const numOf = x => +(/^\d+,\d{1,2}$/.test(x) ? x.replace(',', '.') : x.replace(/,/g, ''));
const numbersIn = t => (t.match(NUM) || []).map(numOf);
const stem = w => w.toLowerCase().replace(/s$/, '');
const MONEY = { $: 'dollars', '€': 'euros', '£': 'pounds', '₹': 'rupees', '¥': 'yen' };
// "Walk 300 miles" renamed to "Walk 500 miles" should aim for 500 too. But the 12 in "wedding on May 12" is no target,
// so the new number only counts in the same sentence, right before the same unit, or as "Walk 500".
function aimFrom(was, now, to, unit) {
  const n = numbersIn(now);
  if (to === '' || n.length !== 1 || !numbersIn(was).includes(+to)) return to;
  const after = now.match(/\d[\d,.]*\s*(\p{L}+)/u)?.[1],
    same = t => t.replace(NUM, '#').trim().toLowerCase();
  const short = /^\p{L}+ [\d,.]+$/u.test(now.trim()) && stem(now.split(' ')[0]) === stem(was.trim().split(' ')[0]);
  return same(was) === same(now) || (unit && after && stem(after) === stem(unit)) || short ? n[0] : to;
}
// "Run 100 miles" already says how many and of what, and so does "Save $5,000".
// "Lose 12 lb" does not say where you start, and "Make 2027 count" is about the year, so those are left alone.
function readName(t) {
  const cash = t.match(/([$€£₹¥])\s?(\d[\d,]*(?:\.\d+)?)/);
  if (cash && numbersIn(t).length === 1) return { to: numOf(cash[2]), unit: MONEY[cash[1]] };
  const m = t.trim().match(/^(?!lose|drop|cut)\p{L}+ (\d[\d,]*(?:\.\d+)?)\s?(?!am$|pm$)(\p{L}{2,})$/iu);
  return m && +m[1] !== YEAR ? { to: numOf(m[1]), unit: m[2] } : null;
}
// What an empty goal looks like. An idea fills some of it in.
const BLANK = { type: 'num', from: 0, to: '', unit: '', steps: '', act: '' };
// The idea's steps and first move are only shown as gray examples. They are yours once you press "Use these steps".
const useIdea = idea => ({ ...BLANK, ...idea, steps: '', act: '', idea, auto: { ...idea }, called: null });
const stepsBox = rows =>
  `<label>One step per line<textarea name="steps" rows="${rows}" placeholder="${esc(W.idea?.steps || 'Pick the place\nBook the travel').replace(/\n/g, '&#10;')}" required>${esc(W.steps)}</textarea></label>${W.idea?.steps ? `<button type="button" class="alt use-steps" data-act="smartsteps" ${W.steps.trim() ? 'hidden' : ''}>Use these steps</button>` : ''}`;
const wordsIn = t => (t.match(/\p{L}{2,}/gu) || []).map(stem);
const alike = (a, b) => wordsIn(a).some(x => x.length > 2 && wordsIn(b).includes(x));
// Runs when the name changed. "Read 12 books" retyped as "Run" is a new goal, so the books go away.
// W.auto holds what we filled in ourselves, from an idea or from the name. Anything you typed by hand stays.
function renamed(was) {
  if (W.n.trim() === was.trim()) return;
  const to = aimFrom(was, W.n, W.to, W.unit);
  if (to !== W.to || W.edit) {
    if (W.auto?.to === W.to) W.auto.to = to;
    W.to = to;
    return;
  }
  const said = W.type === 'num' && readName(W.n),
    auto = W.auto || {};
  if (said) {
    if (!W.unit || W.unit === auto.unit || W.to !== said.to) W.unit = said.unit;
    W.to = said.to;
    W.auto = { ...auto, ...said };
    if (W.idea && !alike(W.n, W.idea.n)) W.idea = null;
    return;
  }
  // The name no longer says it. Keep what was filled in only when the new name is still about the same thing.
  const unit = auto.unit && wordsIn(was).includes(stem(auto.unit)) ? auto.unit : null;
  if (unit ? wordsIn(W.n).includes(stem(unit)) : W.idea ? alike(W.n, W.idea.n) : false) return;
  const own = W.steps.trim() && W.steps !== auto.steps;
  for (const k in BLANK) if (k in auto && W[k] === auto[k] && !(k === 'type' && own)) W[k] = BLANK[k];
  W.idea = W.auto = null;
}
// While someone is still typing the target, "said" holds the number that is in the goal's name.
// The name only changes once the number is finished, so typing 30 does not turn "12 books" into "3 books" on the way.
const keepSmart = typing => {
  const f = box.querySelector('[data-form=smart]');
  if (f)
    for (const e of f.elements)
      if (e.name === 'to') {
        W.said ??= W.to;
        W.to = e.value === '' ? '' : +e.value;
      } else if (e.name) {
        if (e.name === 'n') W.called ??= W.n;
        W[e.name] = e.value;
      }
  if (!typing) {
    Object.assign(W, named());
    if (W.called != null) renamed(W.called);
    W.called = null;
  }
};
const named = () => {
  if (W.said == null || W.to === '') return W;
  const w = { ...W, to: W.said, said: null };
  retarget(w, W.to);
  return w;
};
function smartSay() {
  const w = named(),
    g = asGoal(w),
    bits = [w.n.trim() || (w.at > 1 ? 'My goal' : 'I will...')];
  if (w.at > 0 && has(g, 1) && !(g.type !== 'steps' && !g.from && numbersIn(w.n).includes(+w.to)))
    bits.push(
      g.type === 'steps'
        ? `in ${plural(g.steps.length, 'step')}`
        : `from ${short(g.from)} to ${short(g.to)}${g.unit ? ' ' + g.unit : ''}`,
    );
  if (w.by && w.at > 1) bits.push('by ' + nice(w.by).slice(5));
  if (w.why.trim()) bits.push('because ' + lower(w.why.trim()));
  return (bits.join(', ') + '.').replace('....', '...');
}
const paceSay = g =>
  !has(g, 1)
    ? g.type === 'steps'
      ? 'Write your steps to see the pace.'
      : 'Add a number to see the pace.'
    : daysTo(today(), due(g)) < 1
      ? 'Pick a date after today.'
      : pace(g) + '.';
// A letter turns yellow as soon as its question has an answer. The date is filled in for you, so T waits until you see it.
const lit = (g, n) => (W.edit || n <= Math.max(W.at, W.far || 0)) && has(g, n);
// What to do on this question to light its letter.
const litHint = g =>
  lit(g, W.at)
    ? ''
    : [
        'Give it a name to light up the S.',
        W.type === 'num' ? 'Add a number to light up the M.' : 'Add a step to light up the M.',
        W.feel === 'much'
          ? 'Make it smaller or later, then pick how it feels.'
          : 'Pick one, or write what will help, to light up the A.',
        'Write a few words to light up the R, or skip it.',
        'Pick a date to light up the T.',
      ][W.at];
function smartLive() {
  const g = asGoal(W);
  box.querySelectorAll('.smart button').forEach((b, n) => b.classList.toggle('on', lit(g, n)));
  const u = box.querySelector('.use-steps');
  if (u) u.hidden = !!W.steps.trim();
  const h = box.querySelector('.lit-hint');
  if (h) h.textContent = litHint(g);
  const p = box.querySelector('.plan-line');
  if (p) p.textContent = smartSay();
  const q = box.querySelector('.pace-line');
  if (q) q.textContent = paceSay(asGoal(W));
}
function smartBox() {
  W.far = Math.max(W.far || 0, W.at);
  const g = asGoal(W),
    i = W.at,
    t = today(),
    v = x => esc(W[x] ?? '');
  const ends = [
    ['End of March', YEAR + '-03-31'],
    ['Summer', YEAR + '-06-30'],
    ['End of the year', YEAR + '-12-31'],
  ].filter(x => daysTo(t, x[1]) > 14);
  const panes = [
    `<h2>What do you want to do?</h2><label>Say it so a friend would understand<input name="n" maxlength="80" value="${v('n')}" placeholder="Read 12 books" required autofocus></label>${W.edit ? '' : `<div class="chips">${IDEAS.map((x, n) => `<button type="button" class="alt" data-act="smartidea" data-n="${n}">${x.chip}</button>`).join('')}</div>`}`,
    `<h2>How will you know it's done?</h2><div class="chips"><button type="button" class="alt grow" data-act="smarttype" data-n="num" aria-pressed="${W.type === 'num'}">I reach a number</button><button type="button" class="alt grow" data-act="smarttype" data-n="steps" aria-pressed="${W.type === 'steps'}">I finish the steps</button></div>
     ${W.type === 'num' ? `<div class="fields"><label>Starting at<input name="from" type="number" step="any" value="${v('from')}" required></label><label>Getting to<input name="to" type="number" step="any" value="${v('to')}" placeholder="100" required></label><label>Of what<input name="unit" maxlength="20" value="${v('unit')}" placeholder="miles, pages, hours"></label></div>` : stepsBox(5)}`,
    `<h2>Does this pace feel doable?</h2><p class="big-line pace-line">${esc(paceSay(g))}</p>${
      W.type === 'num'
        ? `<div class="fields with-date"><label>Getting to<input name="to" type="number" step="any" value="${v('to')}" placeholder="100" required></label><label>Of what<input name="unit" maxlength="20" value="${v('unit')}" placeholder="miles, pages"></label><label>Finish by<input name="by" type="date" value="${v('by')}" required></label></div>`
        : `${stepsBox(5)}<label>Finish by<input name="by" type="date" value="${v('by')}" required></label>`
    }<div class="chips">${[
      ['easy', 'Easy'],
      ['stretch', 'A good stretch'],
      ['much', 'Too much'],
    ]
      .map(
        ([k, w]) =>
          `<button type="button" class="alt grow" data-act="smartfeel" data-n="${k}" aria-pressed="${W.feel === k}">${w}</button>`,
      )
      .join('')}</div>
     ${W.feel === 'much' ? `<div class="tip"><p>Good to notice now. ${W.type === 'num' ? 'Aim a little lower, or pick a later date.' : 'Pick a later date, or go back and cut a step.'}</p>${W.type === 'num' && has(g, 1) ? `<button type="button" class="go" data-act="smartless">Make it ${short(lessOf(g))}</button>` : ''}</div>` : W.feel === 'easy' ? '<p class="soft">Easy is a fine place to start. You can raise it later.</p>' : ''}<label>What will help you do it?<input name="help" maxlength="100" value="${v('help')}" placeholder="A friend, a class, a free hour on Sundays"></label>`,
    `<h2>Why does it matter to you?</h2><label>Your reason, for the days you don't feel like it<textarea name="why" rows="3" maxlength="200" placeholder="I want my evenings back from my phone" autofocus>${v('why')}</textarea></label>`,
    `<h2>Lock in the date and a first move</h2><label>Finish by<input name="by" type="date" value="${v('by')}" required></label><div class="chips">${ends.map(([w, d]) => `<button type="button" class="alt" data-act="smartby" data-d="${d}" aria-pressed="${W.by === d}">${w}</button>`).join('')}</div><label>One small thing you can do this week<input name="act" maxlength="100" value="${v('act')}" placeholder="${esc(W.idea?.act || 'The easiest first step')}"></label>`,
  ];
  show(
    `<form data-form="smart" novalidate><p class="soft smart-top">${W.edit ? 'Change this goal' : 'New goal'}${W.back ? '<button type="button" class="fresh" data-act="smartfresh">Start fresh</button>' : ''}</p><div class="smart small">${SMART.map(([l, w], n) => `<button type="button" data-act="smartgo" data-n="${n}" class="${lit(g, n) ? 'on' : ''} ${n === i ? 'here' : ''}" ${n === i ? 'aria-current="step"' : ''} aria-label="${w}"><b>${l}</b><span>${w}</span></button>`).join('')}</div>${panes[i]}<p class="soft lit-hint">${litHint(g)}</p><p class="plan-line">${esc(smartSay())}</p><div class="row">${W.edit ? '<button type="button" class="alt" data-act="close">Cancel</button>' : i ? '<button type="button" class="alt" data-act="smartback">Back</button>' : '<button type="button" class="alt" data-act="close">Cancel</button>'}<button class="go grow">${W.edit ? 'Save' : i < 4 ? 'Next' : 'Make it my goal'}</button></div></form>`,
  );
  box.querySelector('[autofocus]')?.focus();
}
// What still needs an answer on question i, or nothing.
function smartGap(i) {
  const g = asGoal(W),
    late = !W.by || daysTo(today(), W.by) < 1;
  return [
    !W.n.trim() && 'Give it a name first.',
    !has(g, 1) && (W.type === 'num' ? 'Pick a number different from where you start.' : 'Add at least one step.'),
    late && 'Pick a date after today.',
    false,
    late && 'Pick a date after today.',
  ][i];
}
// The five letters at the top open any question, in any order. What is still missing comes up when you save.
function jumpSmart(to) {
  keepSmart();
  W.far = Math.max(W.far || 0, W.at, to);
  W.at = to;
  smartBox();
}
// Closing a new goal halfway keeps it. "Add a goal" then opens it again where you left off.
function leaveSmart() {
  if (!W) return;
  keepSmart();
  // An idea nobody changed is one tap away, so it does not push out a goal you did type in.
  const typed =
    ['n', 'to', 'unit'].some(k => W[k] !== (W.idea?.[k] ?? '')) ||
    ['steps', 'act', 'why', 'help', 'feel'].some(k => W[k].trim() && W[k] !== W.idea?.[k]);
  if (!W.edit && typed) halfGoal = { ...W, back: true };
  W = null;
}
function newSmart() {
  if (!halfGoal) return startSmart({});
  W = halfGoal;
  halfGoal = null;
  smartBox();
}
function nextSmart() {
  keepSmart();
  if (!W.edit && W.at < 4) {
    const gap = smartGap(W.at);
    if (gap) return toastIn(gap);
    W.at++;
    note(392 + W.at * 70, 0.12);
    return smartBox();
  }
  // Every question can have changed by now, so check them all. An older goal's date may have passed. That is fine
  // as long as you did not touch it.
  const fine = i => W.edit && i !== W.at && (i === 2 || i === 4) && W.by === W.was;
  const open = [0, 1, 2, 4].find(i => smartGap(i) && !fine(i));
  if (open !== undefined) {
    const gap = smartGap(open);
    if (open !== W.at) {
      W.at = open;
      smartBox();
    }
    return toastIn(gap);
  }
  const g = asGoal(W);
  const out = {
    id: W.edit || id(),
    n: W.n.trim(),
    type: W.type,
    from: g.from,
    now: g.now,
    to: g.to,
    unit: (W.unit || '').trim(),
    why: W.why.trim(),
    act: (W.act || '').trim(),
    help: (W.help || '').trim(),
    feel: W.feel === 'much' ? '' : W.feel,
    on: W.on,
    by: W.by,
    seen: W.seen || '',
    steps: g.steps,
  };
  if (W.edit) S.goals = S.goals.map(x => (x.id === W.edit ? out : x));
  else S.goals.push(out);
  const fresh = !W.edit;
  goalId = out.id;
  W = null;
  box.close();
  change();
  if (page !== 'goals') go('goals');
  if (fresh) {
    chime(4);
    party($('.bar'), 3, true);
    toast('A real goal, with a plan. Nice.');
  }
}
