/* ---------- Buttons ---------- */
const goal = () => S.goals.find(g => g.id === goalId);
// Finds the next free half hour on the day, for "Plan it".
function freeSlot(k, len = 60) {
  let h = k === today() ? Math.ceil(minuteNow() / 30) * 30 : 540;
  const ev = look(k).ev;
  while (h + len <= 1440 && ev.some(e => e.h < h + len && e.h + e.len > h)) h += 15;
  return Math.min(h, 1380);
}
function planIt(i, h) {
  const x = S.dump.find(d => d.id === i);
  if (!x) return;
  S.dump = S.dump.filter(d => d !== x);
  open(viewDay).ev.push({ id: id(), t: x.t, h, len: 60, d: false });
  hoursAt = (clamp(h - 120, 0, 1440) / 60) * 52;
  if ($('.hours')) $('.hours').scrollTop = hoursAt;
  change();
  toast(`Planned for ${clock(h)}.`);
}

// Asks for a name when someone opens their own planner for the first time.
const askName = () =>
  show(
    '<form data-form="name"><h2>Welcome home</h2><label>What should we call you?<input name="t" maxlength="24" placeholder="Your first name" autocomplete="given-name" autofocus></label><div class="row"><button class="go grow">Come in</button><button type="button" class="alt" data-act="skipname">Skip</button></div></form>',
  );

// The iPhone keyboard leaves the page scrolled down when it closes. Go back up now, and once more when it is gone.
const toTop = () => {
  scrollTo(0, 0);
  setTimeout(() => scrollTo(0, 0), 400);
};

const ACT = {
  go: b => go(b.dataset.p),
  close: () => box.close(),
  undo: () => {
    undo?.();
    $('#toast').hidden = true;
  },
  goday: b => {
    if (box.open) box.close();
    viewDay = b.dataset.d;
    go('today');
  },
  floor: b => floorBox(+b.dataset.m),
  day: b => {
    viewDay = shift(viewDay, +b.dataset.n);
    hoursAt = null;
    $('.hours')?.remove();
    render();
  },
  week: b => {
    habitWeek = shift(habitWeek, 7 * b.dataset.n);
    render();
  },
  month: b => {
    viewMonth += +b.dataset.n;
    render();
  },
  top: b => {
    const x = open(b.dataset.d).top[b.dataset.i];
    if (!x.t.trim()) return $(`[data-k="top${b.dataset.i}"]`)?.focus();
    x.d = !x.d;
    if (x.d) reward(b, b.dataset.d);
    change();
  },
  newev: b => {
    if (justDragged) return;
    eventBox({ id: id(), t: '', h: +b.dataset.h, len: 60 }, true);
  },
  editev: b => {
    if (!justDragged) eventBox(look(viewDay).ev.find(e => e.id === b.dataset.id));
  },
  doneev: b => {
    const e = open(viewDay).ev.find(e => e.id === b.dataset.id);
    e.d = !e.d;
    if (e.d) reward(b, viewDay);
    change();
  },
  delall: b => {
    const i = b.closest('form').dataset.id;
    box.close();
    remove('No more of those.', () => {
      const e = open(viewDay).ev.find(e => e.id === i);
      stopRepeat(e.rid, viewDay);
    });
  },
  bring: () => {
    const o = leftovers(),
      d = open(today());
    let n = 0;
    for (const x of o.l) {
      const s = d.top.find(y => !y.t.trim());
      if (!s) break;
      s.t = x.t;
      s.d = false;
      S.days[o.k].top[x.i].t = '';
      n++;
    }
    change();
    toast(`${plural(n, 'thing')} moved to today.`);
  },
  habitidea: b => {
    S.habits.push({ id: id(), n: b.textContent });
    change();
  },
  card: () => postcard(),
  savecard: () => saveCard(),
  delev: b => {
    const i = b.closest('form').dataset.id;
    box.close();
    remove('Taken off the day.', () => {
      const d = open(viewDay);
      d.ev = d.ev.filter(e => e.id !== i);
    });
  },
  plan: b => planIt(b.dataset.id, freeSlot(viewDay)),
  undump: b => remove('Gone from your head.', () => (S.dump = S.dump.filter(x => x.id !== b.dataset.id))),
  timer: () => {
    if (T.end) {
      T.left = Math.max(0, (T.end - Date.now()) / 1000);
      T.end = 0;
    } else T.end = Date.now() + T.left * 1000;
    keepTimer();
    drawTimer();
  },
  timerset: b => {
    if (b.textContent.includes('min')) T.len = b.dataset.n * 60;
    T.left = T.len;
    T.end = 0;
    keepTimer();
    render();
  },
  pickgoal: b => {
    goalId = b.dataset.id;
    render();
    if (innerWidth < 760) $('.two>.card').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  },
  newgoal: () => newSmart(),
  smartfresh: () => startSmart({}),
  idea: b => startSmart(useIdea(IDEAS[b.dataset.n])),
  smart: b => {
    const g = goal();
    W = { ...g, steps: g.steps.map(x => x.t).join('\n'), by: due(g), was: due(g), edit: g.id, had: g.steps };
    W.at = +b.dataset.n;
    smartBox();
  },
  smartgo: b => jumpSmart(+b.dataset.n),
  smartback: () => {
    keepSmart();
    W.at--;
    smartBox();
  },
  smarttype: b => {
    keepSmart();
    W.type = b.dataset.n;
    smartBox();
  },
  smartidea: b => {
    Object.assign(W, useIdea(IDEAS[b.dataset.n]));
    smartBox();
  },
  smartsteps: () => {
    keepSmart();
    W.steps = W.idea.steps;
    smartBox();
  },
  smartfeel: b => {
    keepSmart();
    W.feel = b.dataset.n;
    smartBox();
  },
  smartless: () => {
    keepSmart();
    const less = lessOf(asGoal(W));
    if (W.auto?.to === W.to) W.auto.to = less;
    retarget(W, less);
    W.feel = 'stretch';
    smartBox();
  },
  smartby: b => {
    keepSmart();
    W.by = b.dataset.d;
    smartBox();
  },
  acttoday: () => {
    const g = goal(),
      d = open(today()),
      s = d.top.find(x => !x.t.trim());
    if (d.top.some(x => x.t === g.act)) return toast('It is already on today.');
    if (s) {
      s.t = g.act;
      s.d = false;
    } else S.dump.push({ id: id(), t: g.act });
    change();
    toast(s ? 'On your three things for today.' : 'Today is full, so it is in Clear your head.');
  },
  meet: b => meetBox(NEIGHBORS[b.dataset.n]),
  decorate: () => decorate(),
  scene: b => {
    S.scene = +b.dataset.n;
    save();
    dress();
    render();
    decorate(box.querySelector('[name=t]').value);
  },
  nextscene: () => {
    S.scene = (S.scene + 1) % SCENE.length;
    note(TUNE[(S.scene * 2) % 8], 0.6);
    change();
  },
  pour: b => {
    const d = open(viewDay);
    poured = d.w || 0;
    d.w = Math.min(poured + 1, 30);
    note(TUNE[clamp(d.w - 1, 0, 7)], 0.4);
    if (d.w === GLASSES) party(b, 2);
    change();
  },
  sip: () => {
    const d = open(viewDay);
    poured = d.w || 0;
    if (poured > 1) d.w = poured - 1;
    else delete d.w;
    change();
  },
  feel: b => {
    const d = open(viewDay),
      n = +b.dataset.n;
    if (d.mo === n) delete d.mo;
    else {
      d.mo = n;
      note(TUNE[n + 1], 0.4);
    }
    change();
  },
  newdream: () => (S.dreams.length >= MOST ? toast('The wall is full. Take one down first.') : dreamBox()),
  dream: b => dreamBox(S.dreams.find(d => d.id === b.dataset.id)),
  wish: b => {
    putUp(...WISHES[b.dataset.n]);
    change();
  },
  art: b => {
    draft.art = +b.dataset.n;
    draft.pic = null;
    drawDraft();
  },
  deldream: () => {
    const i = draft.id;
    box.close();
    remove('Poster taken down.', () => (S.dreams = S.dreams.filter(d => d.id !== i)));
  },
  // A dream that comes true is also a win, so it becomes a star and lights the day.
  stamp: b => {
    const d = S.dreams.find(d => d.id === b.dataset.id),
      win = 'dream-' + d.id;
    if (d.d)
      return remove('Stamp taken off.', () => {
        d.d = false;
        S.wins = S.wins.filter(w => w.id !== win);
      });
    d.d = true;
    S.wins.push({ id: win, d: today(), t: 'It came true: ' + d.t });
    reward(b, today());
    party(b, 3);
    change();
  },
  paint: b => {
    const typed = b.closest('form').t.value;
    S.paint = +b.dataset.n;
    save();
    render();
    decorate(typed);
  },
  sound: () => {
    S.sound = !S.sound;
    change();
    if (S.sound) chime(2);
  },
  pickone: b => {
    const li = [...document.querySelectorAll('[data-dump]')],
      n = Math.floor(Math.random() * li.length);
    let i = 0;
    const total = li.length * 2 + n;
    b.disabled = true;
    const hop = () => {
      li.forEach((x, k) => x.classList.toggle('hot', k === i % li.length));
      note(330 + (i % li.length) * 60, 0.06);
      if (i++ < total) setTimeout(hop, calm ? 0 : 60 + i * 9);
      else {
        b.disabled = false;
        const x = S.dump.find(x => x.id === li[n].dataset.dump);
        if (x) toast(`This one: ${x.t}`);
      }
    };
    hop();
  },
  delgoal: () =>
    remove('Goal removed.', () => {
      S.goals = S.goals.filter(g => g.id !== goalId);
      goalId = null;
    }),
  bump: b => {
    goal().now = Math.round((goal().now + +b.dataset.n) * 100) / 100;
    goal().seen = today();
    if (pct(goal()) >= 1) party(b, 3);
    else party(b, 1);
    change();
  },
  step: b => {
    const s = goal().steps.find(s => s.id === b.dataset.id);
    s.d = !s.d;
    if (s.d) party(b, pct(goal()) >= 1 ? 3 : 1);
    change();
  },
  delstep: b =>
    remove('Step removed.', () => {
      goal().steps = goal().steps.filter(s => s.id !== b.dataset.id);
    }),
  bulb: b => {
    const h = open(b.dataset.d).hab;
    if (h[b.dataset.id]) delete h[b.dataset.id];
    else {
      h[b.dataset.id] = 1;
      reward(b, b.dataset.d);
    }
    change();
  },
  delhabit: b => remove('Habit removed.', () => (S.habits = S.habits.filter(h => h.id !== b.dataset.id))),
  kind: b => {
    pickedKind = b.dataset.n;
    render();
  },
  cat: b => {
    pickedCat = +b.dataset.n;
    render();
  },
  delmoney: b => remove('Entry removed.', () => (S.money.log = S.money.log.filter(x => x.id !== b.dataset.id))),
  readwin: b => winBox(S.wins.find(w => w.id === b.dataset.id)),
  anywin: b => {
    const l = S.wins.filter(w => w.id !== b.dataset.id);
    winBox(l[Math.floor(Math.random() * l.length)]);
  },
  delwin: b => remove('Win removed.', () => (S.wins = S.wins.filter(w => w.id !== b.dataset.id))),
  movein: () => {
    useMine();
    if (S.name) return ACT.enter();
    askName();
  },
  skipname: () => {
    box.close();
    toTop();
    ACT.enter();
  },
  enter: () => {
    leaveIntro();
    if (WEB) navigator.storage?.persist?.().catch(() => {});
  },
  notphone: () => {
    remember('365-phone', '1');
    render();
  },
  peek: () => {
    halfGoal = null;
    box.close();
    S = lived();
    example = true;
    viewDay = today();
    habitWeek = null;
    goalId = null;
    setMonth();
    if ($('#intro').hidden) {
      go('building');
    } else leaveIntro();
  },
  mine: () => {
    const first = !mine;
    useMine();
    go('building');
    // Someone who came in through the example year hasn't been asked for a name yet.
    if (first) {
      ACT.enter();
      askName();
    }
  },
  intro: () => {
    box.close();
    setTimeout(startIntro, matchMedia('(pointer:coarse)').matches ? 600 : 0);
  },
  backup,
  copy,
  phone: () => phoneBox(),
  copystay: async b => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(packed()));
      b.textContent = 'Copied. Now the next step';
    } catch {
      b.textContent = 'Copying was blocked';
    }
  },
  install: async () => {
    const p = installAsk;
    installAsk = null;
    box.close();
    try {
      await p.prompt();
    } catch {}
  },
  restore: () =>
    show(
      `<form data-form="restore"><h2>Bring back a copy</h2><p class="soft">This replaces what is in your planner now.</p><label>Pick your saved file<input type="file" name="file" accept=".json,.txt,application/json,text/plain"></label><label>Or paste the text<textarea name="text" rows="4"></textarea></label><div class="row"><button class="go grow">Bring it back</button><button type="button" class="alt" data-act="close">Cancel</button></div></form>`,
    ),
  wipe: () =>
    show(
      '<h2>Start over?</h2><p style="margin:12px 0 18px">This clears your whole planner: days, goals, dreams, habits, money and wins.</p><div class="row"><button class="go grow" data-act="wipeyes">Clear it all</button><button class="alt" data-act="close">Keep it</button></div>',
    ),
  wipeyes: () => {
    halfGoal = null;
    box.close();
    remove('All clear.', () => {
      S = blank();
      goalId = null;
    });
  },
};
function useMine() {
  if (example) halfGoal = null; // it was started in the example year
  example = false;
  S = mine || blank();
  viewDay = today();
  habitWeek = null;
  goalId = null;
  setMonth();
  if (!mine) save();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) ACT[b.dataset.act](b);
});
$('#openSettings').addEventListener('click', settings);
// Keep the goal builder's plan sentence up to date while typing.
box.addEventListener('input', e => {
  if (W && e.target.closest('[data-form=smart]')) {
    keepSmart(true);
    smartLive();
  }
});
