/* ---------- The pages ---------- */
const head = (title, sub, side = '') =>
  `<div class="top"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${side}</div>`;
const arrows = what =>
  `<div class="row"><button class="round" data-act="${what}" data-n="-1" aria-label="Back"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button><button class="round" data-act="${what}" data-n="1" aria-label="Forward"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button></div>`;
const tick = (on, act, more, name) =>
  `<button class="tick" aria-pressed="${on}" data-act="${act}" data-k="${act}${more.replace(/\W+/g, '')}" ${more} aria-label="${esc(name)}"></button>`;

const DRAW = {
  building() {
    fillRepeats(today());
    const t = today(),
      left = daysTo(t, YEAR + '-01-01'),
      homes = whoLives();
    let lit = 0;
    const floors = [...Array(12).keys()]
      .reverse()
      .map(m => {
        const n = monthDays(YEAR, m);
        return `<div class="floor"><button data-act="floor" data-m="${m}" aria-label="${MONTH[m]}, look closer">${MON[m]}</button><div class="panes">${[
          ...Array(31).keys(),
        ]
          .map(i => {
            if (i >= n) return '<i class="pane off"></i>';
            const k = `${YEAR}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
              c = doneOn(k),
              who = homes.get(k);
            if (c) lit++;
            return `<i class="pane l${level(c)}${k === t ? ' now' : ''}${who ? ' who' : ''}" ${woken ? '' : `style="animation-delay:${m * 60 + i * 9}ms"`} data-act="goday" data-d="${k}" title="${nice(k)}: ${c ? plural(c, 'thing') + ' done' : 'dark'}${who ? `. ${who[1]} lives here` : ''}"></i>`;
          })
          .join('')}</div></div>`;
      })
      .join('');
    const near = NEIGHBORS.find(x => x[0] > lit);
    const d = look(t),
      todo = d.top.map((x, i) => ({ ...x, i })).filter(x => x.t.trim());
    const next = d.ev.filter(e => !e.d && e.h + e.len > minuteNow()).sort((a, b) => a.h - b.h)[0];
    const fill = clamp(saved() / S.money.tank.goal, 0, 1);
    return (
      hello(t, todo.filter(x => !x.d).length, next) +
      `<div class="home ${woken ? '' : 'wake'}"><div><div class="house ${S.habits.length ? 'grown' : ''}">
  <div class="roof">${roofPlants()}${S.house ? `<div class="sign">${esc(S.house)}</div>` : ''}${S.wins
    .slice(-24)
    .map(
      (w, i) =>
        `<i style="left:${31 + ((i * 37) % 40)}%;top:${((i * 53) % 71) * (S.house ? 0.3 : 1)}%;scale:${0.6 + ((i * 7) % 5) / 8}"></i>`,
    )
    .join(
      '',
    )}<button data-act="go" data-p="money" aria-label="Savings tank, ${Math.round(fill * 100)} percent full" title="Savings: ${cash(saved())} of ${cash(S.money.tank.goal)}">${tank(fill)}</button>
  <button data-act="go" data-p="wins" aria-label="${plural(S.wins.length, 'win')} in the sky" title="Your wins"><svg viewBox="0 0 90 100"><path d="M44 100V34M28 100l16-40 16 40M34 84h20" stroke="#5a1b10" stroke-width="4" fill="none"/><path d="M22 34h44M30 24h28M44 12v24" stroke="#5a1b10" stroke-width="4"/><circle cx="44" cy="10" r="5" fill="#ffd65a"/></svg></button></div>
  <div class="walls">${floors}<div class="street"><div class="shop">${SHOP[0]}</div><div class="door ${doneOn(t) ? 'open' : ''}"></div><div class="shop">${SHOP[1]}</div></div></div><div class="walk"></div><div class="traffic" aria-hidden="true">${TRAFFIC}</div></div></div>
  <div class="stack">${WEB && !INSTALLED && !example && matchMedia('(pointer:coarse)').matches && !recall('365-phone') ? '<section class="card"><h2>Keep it on your phone</h2><p class="soft">Add it to your home screen and it opens like an app.</p><div class="row" style="margin-top:12px"><button class="go grow" data-act="phone">Show me how</button><button class="alt" data-act="notphone">Not now</button></div></section>' : ''}${needsCopy() ? '<section class="card"><h3>Time to save a copy</h3><p class="soft">Your planner lives only on this device.</p><button class="go" style="margin-top:10px" data-act="backup">Save a copy</button></section>' : ''}<section class="card lit"><h2>${left > 0 ? plural(left, 'day') + ' until the lights come on' : lit ? 'Look at it glow' : 'Light the first one'}</h2><div class="num">${lit}</div><p>of 365 windows lit</p>${left > 0 ? `<p class="soft">${doneOn(t) ? 'You did something today, so the front door light is on.' : 'Warm up now: finish one thing and the front door lights up.'}</p>` : ''}
  ${near ? `<div class="meter"><i style="width:${((lit - prevNeed(near)) / (near[0] - prevNeed(near))) * 100}%"></i></div><p class="soft" style="margin-top:8px">${plural(near[0] - lit, 'more window')} until ${near[1]} moves in.</p>` : '<p class="soft">Everyone has moved in. Full house.</p>'}</section>
  ${settleCard()}<section class="card"><h2>${nice(t)}</h2>${todo.length ? `<ul class="three">${todo.map(x => `<li>${tick(x.d, 'top', `data-d="${t}" data-i="${x.i}"`, x.t)}<span class="${x.d ? 'done' : ''}">${esc(x.t)}</span></li>`).join('')}</ul>` : next ? '' : `<p class="empty">${d.ev.length ? 'Nothing left on the schedule today.' : 'No plan for today yet.'}</p>`}
  ${next ? `<p class="soft" style="margin-top:10px">Next: ${esc(next.t || 'Untitled')} at ${clock(next.h)}</p>` : ''}<button class="go" style="margin-top:14px;width:100%" data-act="goday" data-d="${t}">Open today</button></section>${settleCard() ? '' : weekCard()}</div></div>
  <section class="card" style="margin-top:28px"><div class="row between"><h2>Your neighbors</h2><div class="row"><button class="alt" data-act="decorate">Paint and name the building</button><button class="go" data-act="card">Share my building</button></div></div><div class="hall">${NEIGHBORS.map((x, i) => (x[0] <= lit ? `<button data-act="meet" data-n="${i}">${portrait(x)}<b>${x[1]}</b></button>` : NEIGHBORS[i - 4]?.[0] > lit ? '' : `<div>${curtain()}<small>at ${plural(x[0], 'window')}</small></div>`)).join('')}</div>${NEIGHBORS.filter(x => x[0] > lit).length > 4 ? `<p class="soft" style="margin-top:12px">And ${NEIGHBORS.filter(x => x[0] > lit).length - 4} more on the waiting list.</p>` : ''}</section>`
    );
  },
  today() {
    fillRepeats(viewDay);
    const k = viewDay,
      d = look(k),
      t = today(),
      day = date(k);
    // Events at the same time sit side by side.
    const ev = [...d.ev].sort((a, b) => a.h - b.h || b.len - a.len);
    let group = [],
      end = -1;
    const settle = () => group.forEach(e => (e.of = Math.max(...group.map(x => x.lane)) + 1));
    const seats = ev.map(e => ({ ...e }));
    for (const e of seats) {
      if (e.h >= end) {
        settle();
        group = [];
        end = -1;
      }
      const used = group.filter(x => x.h + Math.max(x.len, 30) > e.h).map(x => x.lane);
      e.lane = 0;
      while (used.includes(e.lane)) e.lane++;
      group.push(e);
      end = Math.max(end, e.h + Math.max(e.len, 30));
    }
    settle();
    const old = k === t ? leftovers() : { l: [] },
      bring =
        old.l.length && d.top.some(x => !x.t.trim())
          ? `<div class="over"><p>Left from ${old.k === shift(t, -1) ? 'yesterday' : nice(old.k)}: ${old.l.map(x => esc(x.t)).join(', ')}</p><button class="alt" data-act="bring">Bring ${old.l.length > 1 ? 'them' : 'it'} over</button></div>`
          : '';
    const mood =
      d.en == null
        ? 'Slide it to how you really feel.'
        : d.en < 30
          ? 'Low day. One thing is enough.'
          : d.en < 70
            ? 'Steady. Pick your three.'
            : 'Full charge. Do the hard one first.';
    return (
      head(
        `${DAY[day.getDay()]}, ${MONTH[day.getMonth()]} ${day.getDate()}`,
        k === t
          ? 'Today'
          : `${day.getFullYear()} · <button data-act="goday" data-d="${t}" style="text-decoration:underline;min-height:32px">Back to today</button>`,
        `<div class="row" style="flex-wrap:nowrap">${dayWindow(k)}${arrows('day')}</div>`,
      ) +
      `<div class="day"><section class="card plan"><div class="row between"><h2>The day</h2><small>Tap an hour to add</small></div><div class="hours" tabindex="0" aria-label="Schedule"><div class="grid" id="grid">
  ${[...Array(24).keys()].map(h => `<button class="hour" style="top:${h * 52}px" data-act="newev" data-h="${h * 60}" aria-label="Add at ${clock(h * 60)}">${clock(h * 60)}</button>`).join('')}
  ${k === t ? `<div class="nowline" style="top:${(minuteNow() / 60) * 52}px"></div>` : ''}
  ${seats.map(e => `<div class="ev ${e.d ? 'ok' : ''} ${e.len < 60 ? 'tight' : ''}" data-ev="${esc(e.id)}" style="top:${(e.h / 60) * 52 + 1}px;height:${(Math.max(e.len, 30) / 60) * 52 - 2}px;left:calc(58px + (100% - 58px) * ${e.lane / e.of});width:calc((100% - 58px) / ${e.of})"><button class="name" data-act="editev" data-id="${esc(e.id)}">${esc(e.t || 'Untitled')}${e.len >= 45 ? `<small>${clock(e.h)} to ${clock(e.h + e.len)}${e.rid ? ', repeats' : ''}</small>` : ''}</button>${tick(e.d, 'doneev', `data-id="${esc(e.id)}"`, 'Done: ' + e.t)}<span class="grip"></span></div>`).join('')}
  </div></div></section>
  <div class="stack"><section class="card"><h2>Three things</h2><ul class="three">${d.top.map((x, i) => `<li>${tick(x.d, 'top', `data-d="${k}" data-i="${i}"`, x.t || 'Thing ' + (i + 1))}<input class="${x.d ? 'done' : ''}" data-set="top" data-k="top${i}" data-i="${i}" maxlength="120" value="${esc(x.t)}" aria-label="Thing ${i + 1}" placeholder="${['The one that matters most', 'Then this', 'And if there is time'][i]}"></li>`).join('')}</ul>${bring}</section>
  <section class="card" style="flex:1"><h2>Clear your head</h2><form class="row" data-form="dump" style="flex-wrap:nowrap"><input name="t" data-k="dump" maxlength="160" placeholder="Anything on your mind" aria-label="Anything on your mind" required><button class="go">Add</button></form>
  <ul class="dump">${S.dump.map(x => `<li data-dump="${esc(x.id)}"><span>${esc(x.t)}</span><button class="alt" data-act="plan" data-id="${esc(x.id)}">Plan it</button><button class="x" data-act="undump" data-id="${esc(x.id)}" aria-label="Remove ${esc(x.t)}">×</button></li>`).join('') + (S.dump.length > 1 ? '<li class="pickone"><button class="alt" data-act="pickone">Can\'t choose? Pick one for me</button></li>' : '') || '<li style="background:none;padding:0;cursor:auto"><span class="soft">Drag it into the day, or press Plan it.</span></li>'}</ul></section></div>
  <div class="stack side"><section class="card"><h2>Energy</h2><input type="range" min="0" max="100" data-set="energy" data-k="energy" value="${d.en ?? 50}" aria-label="Energy"><p class="soft" id="mood">${mood}</p></section>
  <section class="card"><h2>Focus elevator</h2><div class="lift"><div class="shaft" aria-hidden="true"><i id="rope"></i><b id="cab"></b></div><div class="stackb"><div class="num" id="clock"></div><button class="go" data-act="timer" id="timerGo"></button><button class="alt" data-act="timerset" data-n="25">Start over</button></div></div>
  <div class="chips" style="margin-top:12px">${[10, 25, 50].map(n => `<button class="alt grow" data-act="timerset" data-n="${n}" aria-pressed="${T.len === n * 60}">${n} min</button>`).join('')}</div><p class="soft" style="margin-top:10px">Phone down until it reaches the ground floor.</p></section></div></div>${checkIn(k)}`
    );
  },
  goals() {
    const g = S.goals.find(x => x.id === goalId) || S.goals[0];
    goalId = g?.id;
    let body = '';
    if (g) {
      const t = today(),
        end = due(g),
        p = pct(g),
        over = p >= 1;
      const smart = `<div class="smart">${SMART.map(([l, w], i) => `<button data-act="smart" data-n="${i}" class="${has(g, i) ? 'on' : ''}" aria-label="${w}, ${has(g, i) ? 'done' : 'missing'}"><b>${l}</b><span>${w}</span></button>`).join('')}</div>`;
      const miss = SMART.findIndex((x, i) => !has(g, i));
      const top = `<div class="row" style="flex-wrap:nowrap"><input class="title grow" data-set="goalname" data-k="goalname" value="${esc(g.n)}" maxlength="80" aria-label="Goal name"><button class="alt" data-act="delgoal">Delete</button></div>
    ${g.why ? `<p class="why">Because ${esc(lower(g.why))}</p>` : ''}${g.help ? `<p class="soft">What helps: ${esc(g.help)}</p>` : ''}${smart}${miss >= 0 ? `<p class="soft nudge">${SMART[miss][2]} <button data-act="smart" data-n="${miss}">Add it</button></p>` : ''}`;
      const late = end < t && !over;
      const status = over
        ? '<b class="flag good">You made it</b>'
        : late
          ? '<b class="flag">Past the date</b>'
          : t < g.on
            ? ''
            : (() => {
                const e = Math.min(1, spent(g));
                return p >= e - 0.02
                  ? `<b class="flag good">${p > e + 0.05 ? 'Ahead of plan' : 'On track'}</b>`
                  : `<b class="flag">A bit behind</b>`;
              })();
      const move = `<div class="move"><div class="grow"><label for="goalact">This week's move</label><input id="goalact" data-set="goalact" data-k="goalact" maxlength="100" value="${esc(g.act)}" placeholder="One small thing that gets you closer"></div><button class="go" data-act="acttoday" ${g.act ? '' : 'disabled'}>Put it on today</button></div>`;
      if (g.type === 'steps')
        body =
          top +
          `<div class="row" style="margin:16px 0 4px"><span>${says(g)} climbed, by ${nice(end)}</span>${status}</div><ul class="steps">${g.steps.map((s, i) => `<li style="--i:${Math.min(i, 12)}">${tick(s.d, 'step', `data-id="${esc(s.id)}"`, s.t)}<span class="${s.d ? 'done' : ''}">${esc(s.t)}</span><button class="x" data-act="delstep" data-id="${esc(s.id)}" aria-label="Remove ${esc(s.t)}">×</button></li>`).join('')}</ul><form class="row" data-form="step" style="margin-top:14px;flex-wrap:nowrap"><input name="t" data-k="step${esc(g.id)}" maxlength="120" placeholder="Next step" aria-label="Next step" required><button class="go">Add step</button></form>${move}`;
      else {
        const up = g.to >= g.from,
          st = stairs(g),
          n = st.length;
        body =
          top +
          `<div class="row between" style="margin-top:14px"><div><span class="num">${short(g.now)}</span> <span class="soft">of <b id="goalTo">${short(g.to)}</b> ${esc(g.unit)} by ${nice(end)}</span></div><div class="row"><button class="alt" data-act="bump" data-n="${up ? 1 : -1}">${up ? '+1' : '-1'}</button><button class="alt" data-act="bump" data-n="${up ? 10 : -10}">${up ? '+10' : '-10'}</button></div></div>
      <div class="row" style="margin-top:6px">${status}<span id="pace">${over ? 'Drag the top step higher if you want more.' : late ? 'Pick a new date and keep going.' : `${esc(pace(g))} from here.`}</span></div>
      <div class="stairs" id="stairs" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${st
        .map((x, i) => {
          const a = i ? st[i - 1].f : 0;
          return `<div class="${x.d <= t ? 'past' : ''}" style="--h:${x.f * 100}" title="${short(Math.round((g.from + (g.to - g.from) * x.f) * 10) / 10)} by ${nice(x.d)}"><i style="height:${p <= a + 0.0001 ? 0 : clamp((p / x.f) * 100, 0, 100)}%"></i></div>`;
        })
        .join(
          '',
        )}<button data-drag="goal" data-k="goalknob" aria-label="Change the target, use up and down arrows"><svg viewBox="0 0 24 24" width="22" style="margin:auto" fill="none" stroke="currentColor" stroke-width="2.500"><path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/></svg></button></div><div class="months" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${st.map((x, i) => `<span>${n > 9 && innerWidth < 500 ? x.l[0] : x.l}</span>`).join('')}</div>${move}
      <div class="fields" style="margin-top:18px">${[
        ['from', 'Started at'],
        ['now', 'I am at'],
        ['to', 'Target'],
      ]
        .map(
          ([f, n]) =>
            `<label>${n}<input type="number" step="any" data-set="goalnum" data-f="${f}" data-k="g${f}" value="${g[f]}"></label>`,
        )
        .join('')}</div>`;
      }
    }
    return (
      head('Climb the year', 'Goals you can finish, one step at a time.') +
      `<div class="${g ? 'two' : ''}"><div class="stack" style="gap:10px" ${g ? '' : 'hidden'}>${S.goals.map(x => `<button class="pick" data-act="pickgoal" data-id="${esc(x.id)}" aria-pressed="${x === g}"><h3>${esc(x.n || 'Untitled')}</h3><small>${says(x)}, by ${nice(due(x)).slice(5)}</small><div class="meter"><i style="width:${pct(x) * 100}%"></i></div></button>`).join('')}<button class="go" data-act="newgoal">Add a goal</button></div>
  <section class="card">${body || `<h2>Turn a wish into a plan</h2><p>Five quick questions make it a SMART goal: specific, measurable, achievable, relevant and with a date.</p><div class="chips" style="margin-top:16px">${IDEAS.map((x, i) => `<button class="alt" data-act="idea" data-n="${i}">${x.chip}</button>`).join('')}<button class="go" data-act="newgoal">My own</button></div>`}</section></div>`
    );
  },
  habits() {
    const t = today();
    habitWeek ||= t;
    const first = S.monday ? 1 : 0,
      start = shift(habitWeek, -((date(habitWeek).getDay() - first + 7) % 7)),
      days = [0, 1, 2, 3, 4, 5, 6].map(n => shift(start, n));
    const mid = date(days[3]),
      y = mid.getFullYear(),
      m = mid.getMonth(),
      n = monthDays(y, m),
      pre = `${y}-${String(m + 1).padStart(2, '0')}-`;
    const month = [...Array(n).keys()].map(i => pre + String(i + 1).padStart(2, '0'));
    const run = h => {
      let k = t,
        c = 0;
      if (!look(k).hab[h.id]) k = shift(k, -1);
      while (S.days[k]?.hab[h.id]) {
        c++;
        k = shift(k, -1);
      }
      return c;
    };
    return (
      head('Keep the lights on', 'Miss a day? Just put the next bulb in.', arrows('week')) +
      `<div class="stack"><section class="card">${
        S.habits.length
          ? `<div class="week">${days.map((k, i) => `<div class="d ${k === t ? 'now' : ''}" style="--d:${i}">${DAY[date(k).getDay()].slice(0, 3)}<b>${date(k).getDate()}</b></div>`).join('')}</div>
  ${S.habits.map((h, i) => `<div class="week" style="--c:${BULBS[i % BULBS.length]}"><input data-set="habit" data-id="${esc(h.id)}" data-k="h${esc(h.id)}" value="${esc(h.n)}" maxlength="60" aria-label="Habit name"><button class="x" data-act="delhabit" data-id="${esc(h.id)}" aria-label="Remove ${esc(h.n)}">×</button>${days.map((k, j) => `<button class="bulb" style="--d:${j}" data-act="bulb" data-k="b${esc(h.id)}${j}" data-id="${esc(h.id)}" data-d="${k}" aria-pressed="${!!look(k).hab[h.id]}" ${k > t ? 'disabled' : ''} aria-label="${esc(h.n)}, ${nice(k)}"><i></i></button>`).join('')}</div>`).join('')}`
          : `<h2>Start with one small thing</h2><p>Something you could do even on a bad day.</p><div class="chips" style="margin-top:14px">${HABITS.map(x => `<button class="alt" data-act="habitidea">${x}</button>`).join('')}</div>`
      }
  <form class="row" data-form="habit" style="margin-top:14px;flex-wrap:nowrap;max-width:460px"><input name="t" data-k="habit" maxlength="60" placeholder="${S.habits.length ? 'Another habit' : 'Walk for ten minutes'}" aria-label="New habit" required><button class="go">Add habit</button></form></section>
  ${
    S.habits.length
      ? `<section class="card"><h2>${MONTH[m]}</h2>${S.habits
          .map((h, i) => {
            const c = month.filter(k => S.days[k]?.hab[h.id]).length,
              r = run(h);
            return `<div style="margin-top:12px"><div class="row between"><b>${esc(h.n)}</b><small>${plural(c, 'day')} this month${r > 1 ? `, ${r} in a row now` : ''}</small></div><div class="dots">${month.map(k => `<i title="${nice(k)}" ${S.days[k]?.hab[h.id] ? `style="background:${BULBS[i % BULBS.length]}"` : ''}></i>`).join('')}</div></div>`;
          })
          .join('')}</section>`
      : ''
  }${gardenCard()}</div>`
    );
  },
  money() {
    const y = Math.floor(viewMonth / 12),
      m = viewMonth % 12,
      pre = `${y}-${String(m + 1).padStart(2, '0')}`,
      M = S.money;
    const log = M.log.filter(x => x.d.startsWith(pre)).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0)),
      of = k => log.filter(x => x.k === k);
    const out = sum(of('out'), x => x.a),
      left = Math.round((M.budget - out) * 100) / 100,
      n = monthDays(y, m),
      t = today(),
      here = t.startsWith(pre),
      rest = here ? n - date(t).getDate() + 1 : 0;
    const cats = CATS.map(([name, c], i) => ({
        name,
        c,
        a: sum(
          of('out').filter(x => x.c === i),
          x => x.a,
        ),
      })),
      have = saved(),
      full = clamp(have / M.tank.goal, 0, 1);
    return (
      head(`${MONTH[m]} money`, y !== YEAR ? String(y) : '', arrows('month')) +
      `<div class="cash"><section class="card"><h2>${left < 0 ? 'Over by' : 'Left to spend'}</h2><div class="num" id="leftNow">${cash(Math.abs(left))}</div>
  <p class="soft">${left < 0 ? 'It happens. Next month is a new floor.' : here ? `About ${cash(Math.floor(left / rest))} a day for the next ${plural(rest, 'day')}.` : `${cash(out)} spent.`}</p>
  <label style="margin-top:14px">Spending limit each month<input type="number" min="0" step="any" inputmode="decimal" data-set="budget" data-k="budget" value="${M.budget}"></label>
  <h3 style="margin-top:18px">Where it went</h3>${
    out
      ? `<div class="split" style="margin-top:8px">${cats
          .filter(c => c.a)
          .map(c => `<i style="flex:${c.a};background:${c.c}" title="${c.name}"></i>`)
          .join('')}</div><div class="keys">${cats
          .filter(c => c.a)
          .sort((a, b) => b.a - a.a)
          .map(c => `<div><i style="background:${c.c}"></i>${c.name}<b>${cash(c.a)}</b></div>`)
          .join('')}</div>`
      : '<p class="empty">Nothing spent yet.</p>'
  }
  ${of('in').length ? `<p style="margin-top:12px;border-top:1px solid var(--line);padding-top:12px" class="row between"><span>Came in</span><b>${cash(sum(of('in'), x => x.a))}</b></p>` : ''}</section>
  <section class="card"><h2>Write it down</h2><form data-form="money" class="stackb" style="gap:10px"><div class="chips">${[
    ['out', 'Spent'],
    ['in', 'Came in'],
    ['save', 'Saved'],
  ]
    .map(
      ([k, w]) =>
        `<button type="button" class="alt grow" data-act="kind" data-n="${k}" aria-pressed="${pickedKind === k}">${w}</button>`,
    )
    .join('')}</div>
  <div class="row" style="flex-wrap:nowrap"><input name="a" data-k="amt" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="${S.cur}0" aria-label="Amount" required style="width:110px;flex:none"><input name="t" data-k="amtfor" maxlength="80" placeholder="What for" aria-label="What for"></div>
  ${pickedKind === 'out' ? `<div class="chips">${CATS.map((c, i) => `<button type="button" class="alt" data-act="cat" data-n="${i}" aria-pressed="${pickedCat === i}">${c[0]}</button>`).join('')}</div>` : ''}<button class="go">Add</button></form>
  <ul class="log" style="margin-top:14px">${log.map(x => `<li><span>${esc(x.t || { in: 'Money in', out: CATS[x.c][0], save: 'To the tank' }[x.k])}<br><small>${nice(x.d)}${x.k === 'save' ? ', saved' : ''}</small></span><b>${x.k === 'in' ? '+' : ''}${cash(x.a)}</b><button class="x" data-act="delmoney" data-id="${esc(x.id)}" aria-label="Remove">×</button></li>`).join('')}</ul></section>
  <section class="card tank">${tank(full)}<div class="row between" style="margin-top:12px;flex-wrap:nowrap"><div class="num" style="font-size:38px">${cash(have)}</div><b>${Math.round(full * 100)}%</b></div><p class="soft">${full === 1 ? 'The tank is full.' : `${cash(Math.round((M.tank.goal - have) * 100) / 100)} to fill the rooftop tank.`}</p>
  <div class="stackb" style="margin-top:12px"><label>Saving for<input data-set="tankname" data-k="tankname" maxlength="60" value="${esc(M.tank.name)}"></label><label>Goal<input type="number" min="1" step="any" inputmode="decimal" data-set="tankgoal" data-k="tankgoal" value="${M.tank.goal}"></label></div></section></div>`
    );
  },
  wins() {
    // Each month has its own patch of sky. Wins in the same month are joined up like a constellation.
    const cols = innerWidth < 760 ? 3 : 4,
      rows = 12 / cols,
      spots = {},
      lines = [],
      seen = {};
    const hash = s => {
      let h = 7;
      for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      return (h ^ (h >>> 13)) >>> 0;
    };
    const names = MON.map(
      (m, i) =>
        `<span style="left:${((i % cols) / cols) * 100}%;top:${(Math.floor(i / cols) / rows) * 100}%">${!i && today() < YEAR + '-01-01' ? 'Dec and Jan' : m}</span>`,
    ).join('');
    for (const w of [...S.wins].sort((a, b) => (a.d < b.d ? -1 : 1))) {
      const d = date(w.d),
        i = d.getFullYear() === YEAR ? d.getMonth() : d.getFullYear() < YEAR ? 0 : 11,
        h = hash(w.id);
      const g = d.getFullYear() * 12 + d.getMonth(),
        nth = (seen[g] = (seen[g] || 0) + 1);
      // Each next star in a month sits at a different height, so two wins on one day don't cover each other.
      const p = [
        (((i % cols) + 0.2 + (d.getDate() / 31) * 0.62 + ((h % 100) - 50) / 900) / cols) * 100,
        ((Math.floor(i / cols) + 0.32 + ((nth * 0.618) % 1) * 0.54) / rows) * 100,
        w,
      ];
      if (spots[g]) lines.push([spots[g], p]);
      spots[g] = p;
      w.p = p;
    }
    const list = [...S.wins].sort((a, b) => (a.d < b.d ? 1 : -1));
    const phone = innerWidth <= 760,
      form = `<section class="card"><h2>Add a win</h2><form data-form="win" class="stackb"><textarea name="t" data-k="win" rows="2" maxlength="280" placeholder="Something good that happened" aria-label="Something good that happened" required></textarea><button class="go">Send it up</button></form></section>`; // on a phone the box to write in comes before the sky
    const html =
      head('Look up', 'Every win is a star over your building.') +
      `<div class="wins">${phone ? form : ''}<div class="night"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.map(([a, b]) => `<line vector-effect="non-scaling-stroke" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`).join('')}</svg>${names}${list.map(w => `<button class="star ${w.id === newWin ? 'new' : ''}" style="left:${w.p[0]}%;top:${w.p[1]}%" data-act="readwin" data-id="${esc(w.id)}" title="${esc(w.t)}" aria-label="${esc(w.t)}"><svg viewBox="0 0 24 24"><path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12C8 11 11 8 12 0z"/></svg></button>`).join('')}</div>
  <div class="stack">${phone ? '' : form}
  <section class="card"><div class="row between"><h2>${plural(S.wins.length, 'win')}</h2>${list.length ? '<button class="alt" data-act="anywin">Read me one</button>' : ''}</div><ul class="log">${
    list
      .slice(0, 40)
      .map(
        w =>
          `<li><span>${esc(w.t)}<br><small>${nice(w.d)}</small></span><button class="x" data-act="delwin" data-id="${esc(w.id)}" aria-label="Remove">×</button></li>`,
      )
      .join('') || '<li><span class="soft">Small ones count. You made the bed? That is a star.</span></li>'
  }</ul></section></div></div>`;
    S.wins.forEach(w => delete w.p);
    newWin = null;
    return html;
  },
};
// What you see through the two shop windows: a plant shop, and a café with a cat.
const SHOP = [
  '<path d="M20 44v-8h12v8M58 44v-10h16v10M100 44v-7h11v7M140 44v-10h16v10" fill="#bd4129"/><path d="M26 36c-9-2-10-10-8-14 6 2 8 6 8 14 0-9 4-14 9-15 1 8-2 13-9 15M66 34c-12-3-14-13-12-20 8 3 12 9 12 20 0-12 5-19 13-21 2 11-3 18-13 21M105 37c-6-3-7-9-5-13 5 3 6 7 5 13 1-7 4-11 9-12 0 7-3 11-9 12M148 34c-12-3-14-13-12-20 8 3 12 9 12 20 0-12 5-19 13-21 2 11-3 18-13 21" fill="#1f7a5c"/>',
  '<path d="M40 0v12M92 0v12M144 0v12" stroke="#17323a" stroke-width="1.500"/><path d="M32 18a8 8 0 0 1 16 0zM84 18a8 8 0 0 1 16 0zM136 18a8 8 0 0 1 16 0z" fill="#bd4129"/><path d="M18 32h34v3H37v9h-4v-9H18zM132 32h34v3h-15v9h-4v-9h-15z" fill="#8f2d1b"/><path d="M29 26h9v6h-9zM144 26h9v6h-9z" fill="#17616b"/><path d="M82 44c-1-9 3-12 7-13l-1-8 4 3h4l4-3-1 9c4 4 5 8 4 12 5 0 7-3 6-8 5 6 1 12-5 12H82z" fill="#17323a"/>',
].map(x => `<svg viewBox="0 0 180 44" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${x}</svg>`);
const BULBS = ['#ffd043', '#ff7f5c', '#58c6b4', '#f08bb4', '#6db4ee', '#a6cf5a'];
function tank(f) {
  const h = 46 * f;
  return `<svg viewBox="0 0 90 100" aria-hidden="true"><path d="M20 68l-6 32M70 68l6 32M45 68v32M17 84h56" stroke="#5a1b10" stroke-width="4"/><rect x="14" y="22" width="62" height="46" fill="#fff3dc"/><rect x="14" y="${68 - h}" width="62" height="${h}" fill="#4fb3c4"/>${f > 0.02 && f < 1 ? `<rect x="14" y="${68 - h}" width="62" height="2.500" fill="#c9eef2"/>` : ''}<path d="M64 22h12v46H64z" fill="#0002"/><path d="M14 34h62M14 54h62" stroke="#5a1b10" stroke-width="2"/><rect x="14" y="22" width="62" height="46" fill="none" stroke="#5a1b10" stroke-width="3"/><path d="M8 23 45 3l37 20z" fill="#5a1b10"/></svg>`;
}
