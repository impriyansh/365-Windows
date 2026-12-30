/* ---------- Typing ---------- */
const SET = {
  top: (e, v) => {
    open(viewDay).top[e.dataset.i].t = v;
    if (!v.trim()) open(viewDay).top[e.dataset.i].d = false;
  },
  energy: (e, v) => (open(viewDay).en = +v),
  sleep: (e, v) => (open(viewDay).sl = +v),
  goalname: (e, v) => {
    const g = goal();
    if (g.type !== 'steps') g.to = aimFrom(g.n, v, g.to, g.unit);
    g.n = v;
  },
  goalact: (e, v) => (goal().act = v.trim()),
  goalnum: (e, v) => {
    if (v !== '' && Number.isFinite(+v)) {
      const g = goal();
      if (e.dataset.f === 'to') retarget(g, +v);
      else {
        if (e.dataset.f === 'from' && g.now === g.from) g.now = +v; // nothing done yet, so you are still at the start
        g[e.dataset.f] = +v;
      }
      g.seen = today();
    }
  },
  habit: (e, v) => {
    if (v.trim()) S.habits.find(h => h.id === e.dataset.id).n = v.trim();
  },
  budget: (e, v) => (S.money.budget = Math.max(0, +v || 0)),
  tankname: (e, v) => (S.money.tank.name = v),
  tankgoal: (e, v) => (S.money.tank.goal = Math.max(1, +v || 1)),
  name: (e, v) => (S.name = v.trim()),
  cur: (e, v) => (S.cur = v),
  monday: (e, v) => (S.monday = !!v),
};
document.addEventListener('change', e => {
  const f = SET[e.target.dataset.set];
  if (f) {
    f(e.target, e.target.value);
    change();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset?.set && e.target.tagName === 'INPUT') {
    const n = e.target.dataset.set === 'top' && $(`[data-k="top${+e.target.dataset.i + 1}"]`);
    if (n) n.focus();
    else e.target.blur();
  }
});

const FORM = {
  dump: f => {
    S.dump.push({ id: id(), t: f.t.value.trim() });
  },
  step: f => {
    goal().steps.push({ id: id(), t: f.t.value.trim(), d: false });
  },
  habit: f => {
    S.habits.push({ id: id(), n: f.t.value.trim() });
  },
  dream: f => {
    const old = S.dreams.find(d => d.id === draft.id),
      d = old || { id: draft.id, d: false };
    d.t = f.t.value.trim();
    d.art = draft.art;
    if (!old) {
      S.dreams.push(d);
      note(659.25);
    }
    const had = picOf(d.id);
    let good = true;
    if (draft.pic && draft.pic !== had) good = keepPic(d.id, draft.pic);
    if (!draft.pic && had) dropPic(d.id);
    box.close();
    if (!good) toast('There is no room left to save that photo. It will be gone when you close the page.');
  },
  win: f => {
    const w = { id: id(), d: today(), t: f.t.value.trim() };
    S.wins.push(w);
    newWin = w.id;
    reward(f, today());
  },
  money: f => {
    const t = today(),
      pre = `${Math.floor(viewMonth / 12)}-${String((viewMonth % 12) + 1).padStart(2, '0')}`;
    S.money.log.push({
      id: id(),
      d: t.startsWith(pre) ? t : pre + '-01',
      k: pickedKind,
      a: Math.round(f.a.value * 100) / 100,
      t: f.t.value.trim(),
      c: pickedCat,
    });
  },
  name: f => {
    S.name = f.t.value.trim();
    box.close();
    toTop();
    if (!$('#intro').hidden) {
      save();
      ACT.enter();
    }
  },
  smart: () => {
    nextSmart();
  },
  house: f => {
    S.house = f.t.value.trim();
    box.close();
    toast(S.house ? `Welcome to ${S.house}.` : 'The sign is down.');
  },
  event: f => {
    const old = open(viewDay),
      was = old.ev.find(e => e.id === f.dataset.id),
      d = f.d.value || viewDay,
      h = +f.h.value,
      len = Math.min(+f.len.value, 1440 - h),
      t = f.t.value.trim(),
      k = f.rep.value;
    const rule = S.rep.find(x => x.id === was?.rid),
      all = !rule || f.all?.checked;
    let rid = was?.rid;
    // A new day or a new rhythm: the old plan ends here, and a new one starts below.
    if (rule && all && (k !== rule.k || d !== viewDay)) {
      stopRepeat(rid, d < viewDay ? d : viewDay, was.id);
      rid = undefined;
    } else if (rule && all) {
      fillUpTo(rule, viewDay);
      Object.assign(rule, { t, h, len });
      for (const [n, x] of Object.entries(S.days))
        if (n >= viewDay) for (const e of x.ev) if (e.rid === rid && !e.d) Object.assign(e, { t, h, len });
    }
    if (k && !rid) {
      rid = id();
      S.rep.push({ id: rid, t, h, len, k, from: d });
      (open(d).rs ||= {})[rid] = 1;
    }
    old.ev = old.ev.filter(e => e !== was);
    open(d).ev.push({ id: f.dataset.id, t, h, len, d: was?.d || false, ...(rid ? { rid } : {}) });
    box.close();
    if (d !== viewDay) toast('Moved to ' + nice(d) + '.');
  },
  restore: async f => {
    const file = f.file.files[0];
    let s = null,
      raw = null;
    try {
      raw = JSON.parse(file ? await file.text() : f.text.value);
      s = tidy(raw);
    } catch {}
    if (!s) return toastIn('That does not look like a planner copy.');
    box.close();
    if (example) useMine();
    const had = Object.keys(raw.pics || {}).map(i => [i, picOf(i)]); // the photos these ones replace, for Undo
    const fit = unpackPics(raw.pics);
    if (!fit) setTimeout(() => toast('Your planner is back, but some photos did not fit.', undo), 100);
    if (!$('#intro').hidden) {
      mine = s;
      save0();
      useMine();
      leaveIntro();
      toast('Your planner is back.');
      return true;
    }
    remove('Your planner is back.', () => {
      S = s;
      goalId = null;
    });
    const back = undo;
    undo = () => {
      if (!example) for (const [i, pic] of had) pic ? keepPic(i, pic) : dropPic(i);
      back();
    };
    return true;
  },
};
const toastIn = m => {
  let p = box.querySelector('.err');
  if (!p) {
    p = document.createElement('p');
    p.className = 'err';
    p.setAttribute('role', 'alert');
    p.style.cssText = 'color:#a32d17;font-weight:600';
    // Above the buttons, so they stay in reach when the keyboard is open.
    const f = box.querySelector('form'),
      row = [...f.children].filter(x => x.matches('.row')).at(-1);
    row ? row.before(p) : f.append(p);
  }
  p.textContent = m;
  p.scrollIntoView({ block: 'nearest' });
};
document.addEventListener('submit', e => {
  const f = e.target,
    n = f.dataset.form;
  if (!n) return;
  e.preventDefault();
  if (n === 'restore') return void FORM.restore(f);
  if (n === 'smart') return FORM.smart(f);
  const main = f.querySelector('[name=t],[name=n]');
  if (!['money', 'house', 'name'].includes(n) && !main.value.trim()) return main.focus();
  if (n === 'money' && !(+f.a.value > 0)) return;
  FORM[n](f);
  f.reset();
  change();
});
