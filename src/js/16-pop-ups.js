/* ---------- Messages, undo and pop-ups ---------- */
let toastTimer, undo;
function toast(msg, back) {
  const t = $('#toast');
  undo = back;
  clearTimeout(toastTimer);
  t.innerHTML = `<span>${esc(msg)}</span>${back ? '<button data-act="undo">Undo</button>' : ''}`;
  t.hidden = false;
  toastTimer = setTimeout(() => (t.hidden = true), back ? 8000 : 5000);
}
// Undo takes back one change and keeps everything done since. "was" is before that change, "then" is right after it.
function takeBack(was, then, cur) {
  if (JSON.stringify(was) === JSON.stringify(then)) return cur;
  if ([was, then, cur].every(Array.isArray)) {
    if (![...was, ...then, ...cur].every(x => x?.id))
      return was.length === cur.length && then.length === cur.length
        ? cur.map((x, i) => takeBack(was[i], then[i], x))
        : was;
    const find = (list, x) => list.find(y => y.id === x.id);
    const out = cur
      .filter(x => find(was, x) || !find(then, x))
      .map(x => (find(was, x) && find(then, x) ? takeBack(find(was, x), find(then, x), x) : x));
    was.forEach((x, i) => {
      if (!find(then, x) && !find(out, x)) out.splice(i, 0, x);
    });
    return out;
  }
  if ([was, then, cur].every(x => x && typeof x === 'object' && !Array.isArray(x))) {
    const out = {};
    for (const k of new Set([...Object.keys(was), ...Object.keys(then), ...Object.keys(cur)])) {
      const v = takeBack(was[k], then[k], cur[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  return was;
}
function remove(msg, fn) {
  const before = JSON.stringify(S),
    was = example;
  fn();
  const after = JSON.stringify(S);
  change();
  toast(msg, () => {
    if (was !== example) return;
    S = takeBack(JSON.parse(before), JSON.parse(after), S);
    change();
  });
}
const box = $('#box');
// Every pop-up gets an x in the corner, unless it brings its own.
const show = html => {
  box.innerHTML = html.includes('class="x" data-act="close"')
    ? html
    : html + '<button type="button" class="x shut" data-act="close" aria-label="Close">×</button>';
  if (!box.open) box.showModal();
};
// A tap on the dark area closes a pop-up, but only when the tap also started there.
const outside = e => {
  const r = box.getBoundingClientRect();
  return e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
};
let onDark = false;
box.addEventListener('pointerdown', e => (onDark = outside(e)));
box.addEventListener('click', e => {
  if (onDark && outside(e)) box.close();
});
// iPhone leaves the strip behind the clock a little dark after a box closes. A tiny color change makes it repaint.
const freshStrip = () => {
  if (box.open) return;
  const b = document.body;
  b.style.backgroundColor = getComputedStyle(b).backgroundColor.replace(/\d+(?=\)$)/, n => +n + 1);
  requestAnimationFrame(() => requestAnimationFrame(skyTop));
};
box.addEventListener('close', () => {
  if (!box.open) leaveSmart();
});
box.addEventListener('close', () => setTimeout(freshStrip, 350));
// Blue rings are for people who use the Tab key, not for taps.
addEventListener('pointerdown', () => document.documentElement.classList.add('taps'), true);
addEventListener(
  'keydown',
  e => {
    if (e.key === 'Tab') document.documentElement.classList.remove('taps');
  },
  true,
);
// Someone is in a pop-up or typing on the page. The add box at the top is never redrawn, so it does not count.
const busy = () =>
  box.open || !!night || !!document.activeElement?.closest('#main input, #main textarea, #main select');

function eventBox(e, isNew) {
  const rule = S.rep.find(x => x.id === e.rid);
  const opts = v =>
    [...Array(96).keys()]
      .map(i => i * 15)
      .concat(v % 15 ? [v] : [])
      .sort((a, b) => a - b)
      .map(m => `<option value="${m}" ${m === v ? 'selected' : ''}>${clock(m)}</option>`)
      .join('');
  show(
    `<form data-form="event" data-id="${esc(e.id)}" data-new="${isNew ? 1 : ''}"><h2>${isNew ? 'Add to the day' : 'Change it'}</h2><label>What<input name="t" maxlength="120" value="${esc(e.t)}" required autofocus></label><div class="fields"><label>Day<input name="d" type="date" value="${viewDay}" required></label><label>Starts<select name="h">${opts(e.h)}</select></label><label>Repeats<select name="rep">${[
      ['', 'Never'],
      ['day', 'Every day'],
      ['work', 'Weekdays'],
      ['week', 'Every week'],
    ]
      .map(([v, w]) => `<option value="${v}" ${v === (rule?.k || '') ? 'selected' : ''}>${w}</option>`)
      .join('')}</select></label><label>Lasts<select name="len">${[
      ...new Set([15, 30, 45, 60, 90, 120, 180, 240, 480, e.len]),
    ]
      .sort((a, b) => a - b)
      .map(
        n =>
          `<option value="${n}" ${n === e.len ? 'selected' : ''}>${n < 60 ? n + ' min' : (n / 60) % 1 && n % 30 ? Math.floor(n / 60) + ' h ' + (n % 60) + ' min' : plural(n / 60, 'hour')}</option>`,
      )
      .join(
        '',
      )}</select></label></div>${rule ? '<label class="check"><input type="checkbox" name="all" checked> Change the coming ones too</label>' : ''}<div class="row"><button class="go grow">${isNew ? 'Add' : 'Save'}</button>${isNew ? '' : `<button type="button" class="alt" data-act="delev">${rule ? 'Delete this one' : 'Delete'}</button>`}${rule ? '<button type="button" class="alt" data-act="delall">Delete all coming</button>' : ''}<button type="button" class="alt" data-act="close">Cancel</button></div></form>`,
  );
}
// Ends a repeating plan from this day on. Ones already done stay.
function stopRepeat(rid, from, keep) {
  const rule = S.rep.find(x => x.id === rid);
  if (rule) fillUpTo(rule, from);
  S.rep = S.rep.filter(x => x.id !== rid);
  for (const [k, d] of Object.entries(S.days))
    if (k >= from) d.ev = d.ev.filter(e => e.rid !== rid || e.d || e.id === keep);
  for (const d of Object.values(S.days)) for (const e of d.ev) if (e.rid === rid) delete e.rid;
}
function floorBox(m) {
  const first = (new Date(YEAR, m, 1).getDay() - (S.monday ? 1 : 0) + 7) % 7,
    t = today();
  const w = S.monday ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  show(
    `<div class="row between" style="margin-bottom:14px"><h2>${MONTH[m]}</h2><button class="x" data-act="close" aria-label="Close">×</button></div><div class="cal">${w.map(d => `<small>${DAY[d].slice(0, 2)}</small>`).join('')}${'<i></i>'.repeat(first)}${[
      ...Array(monthDays(YEAR, m)).keys(),
    ]
      .map(i => {
        const k = `${YEAR}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
        return `<button class="l${level(doneOn(k))} ${k === t ? 'now' : ''}" data-act="goday" data-d="${k}" aria-label="${nice(k)}, ${plural(doneOn(k), 'thing')} done${planned(k) ? ', has plans' : ''}">${i + 1}${planned(k) ? '<i></i>' : ''}</button>`;
      })
      .join('')}</div>`,
  );
}
const winBox = w =>
  show(
    `<p class="quote">${esc(w.t)}</p><p class="soft" style="margin:12px 0 18px">${nice(w.d)}</p><div class="row"><button class="go grow" data-act="close">Nice</button>${S.wins.length > 1 ? `<button class="alt" data-act="anywin" data-id="${esc(w.id)}">Another one</button>` : ''}</div>`,
  );
function settings() {
  show(`<div class="set"><div class="row between"><h2>Settings</h2><button class="x" data-act="close" aria-label="Close">×</button></div>
  <label>Your name<input data-set="name" maxlength="24" value="${esc(S.name)}" placeholder="So the building can say hello" autocomplete="given-name"></label>
  <div class="fields"><label>Money sign<select data-set="cur">${[...new Set(['$', '€', '£', '₹', '¥', S.cur])].map(c => `<option ${c === S.cur ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label><label>Week starts on<select data-set="monday"><option value="1" ${S.monday ? 'selected' : ''}>Monday</option><option value="" ${S.monday ? '' : 'selected'}>Sunday</option></select></label></div>
  <div class="row"><button class="alt" data-act="decorate">Paint and name the building</button>${WEB && !INSTALLED ? '<button class="alt" data-act="phone">Put it on your home screen</button>' : ''}</div><div><h3>Backup</h3><p class="soft">${cloudOn ? 'Your planner is saved to your Claude account, so it follows you to your other devices.' : 'Your planner lives only on this device. Clearing browser data erases it, so save a copy now and then.'}${lastCopy() ? ` Last copy: ${nice(lastCopy())}.` : ''}</p><div class="row" style="margin-top:10px"><button class="alt" data-act="backup">Save a copy</button><button class="alt" data-act="copy">Copy as text</button><button class="alt" data-act="restore">Bring back a copy</button></div></div>
  <div class="row"><button class="alt" data-act="intro">Play the opening</button>${example ? '' : '<button class="alt" data-act="peek">See the example year</button><button class="alt" data-act="wipe">Start over</button>'}</div><small>Lettering: Big Shoulders and Instrument Sans, both under the SIL Open Font License. Made by @build.it.with.ai.</small></div>`);
}
