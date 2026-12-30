/* ---------- Dragging ---------- */
// The target has to stay on its own side of the start, and never drops below zero.
const canAim = (g, n) => (g.to >= g.from ? n > g.from : n < g.from && (n >= 0 || g.to < 0));
let justDragged = false;
const dragEnd = () => {
  justDragged = true;
  setTimeout(() => (justDragged = false), 50);
};
document.addEventListener('pointerdown', e => {
  if (e.button) return;
  const ev = e.target.closest('.ev'),
    note = e.target.closest('[data-dump]'),
    knob = e.target.closest('[data-drag=goal]');
  // Dragging the top stair changes the goal.
  if (knob) {
    const g = goal(),
      h = $('#stairs').clientHeight - 26,
      y0 = e.clientY,
      to0 = g.to,
      span = g.to - g.from || 1;
    e.preventDefault();
    knob.setPointerCapture(e.pointerId);
    const nice = n => {
      const s = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(span) || 1)) - 1);
      return Math.round(n / s) * s;
    };
    let to = to0;
    const mv = x => {
      if (to === to0 && Math.abs(x.clientY - y0) < 6) return; // a tiny slip is not a drag
      const n = nice(to0 + (span * (y0 - x.clientY)) / h);
      if (canAim(g, n)) {
        to = n;
        $('#goalTo').textContent = n.toLocaleString();
        $('#stairs').style.transform = `translateY(${clamp((x.clientY - y0) / 8, -16, 16)}px)`;
      }
    };
    const up = () => {
      knob.removeEventListener('pointermove', mv);
      if (to === to0) return;
      retarget(g, to);
      change();
    };
    knob.addEventListener('pointermove', mv);
    knob.addEventListener('pointerup', up, { once: true });
    knob.addEventListener('pointercancel', up, { once: true });
    return;
  }
  if (e.target.closest('.tick,.alt,.x') || (!ev && !note)) return;
  const touch = e.pointerType === 'touch';
  if (touch) return; // on phones, tap an event to change its time
  const x0 = e.clientX,
    y0 = e.clientY;
  let moved = false,
    ghost;
  const item = ev && open(viewDay).ev.find(x => x.id === ev.dataset.ev),
    h0 = item?.h,
    l0 = item?.len,
    size = e.target.closest('.grip');
  const at = p => {
    const g = $('#grid').getBoundingClientRect(),
      v = $('.hours').getBoundingClientRect();
    return p.clientX > v.left && p.clientX < v.right && p.clientY > v.top && p.clientY < v.bottom
      ? clamp(Math.round(((p.clientY - g.top) / 52) * 4) * 15, 0, 1380)
      : null;
  };
  const mv = p => {
    if (!moved && Math.hypot(p.clientX - x0, p.clientY - y0) < 5) return;
    moved = true;
    p.preventDefault();
    if (item) {
      const dm = Math.round(((p.clientY - y0) / 52) * 4) * 15;
      ev.classList.add('drag');
      if (size) {
        item.len = clamp(l0 + dm, 15, 1440 - h0);
        ev.style.height = (Math.max(item.len, 30) / 60) * 52 - 2 + 'px';
      } else {
        item.h = clamp(h0 + dm, 0, 1440 - l0);
        ev.style.top = (item.h / 60) * 52 + 1 + 'px';
      }
      const s = ev.querySelector('small');
      if (s) s.textContent = `${clock(item.h)} to ${clock(item.h + item.len)}`;
    } else {
      ghost ||= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ghost-note' }));
      const h = at(p),
        n = S.dump.find(x => x.id === note.dataset.dump);
      ghost.textContent = (n?.t || '') + (h === null ? '' : ' at ' + clock(h));
      ghost.style.left = p.clientX + 10 + 'px';
      ghost.style.top = p.clientY + 10 + 'px';
    }
  };
  const up = p => {
    removeEventListener('pointermove', mv);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    ghost?.remove();
    if (!moved) return;
    dragEnd();
    if (item) return change();
    const h = p.type === 'pointerup' ? at(p) : null;
    if (h !== null) planIt(note.dataset.dump, h);
  };
  addEventListener('pointermove', mv);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => {
  if (e.target.dataset?.drag === 'goal' && /Arrow(Up|Down)/.test(e.key)) {
    e.preventDefault();
    const g = goal(),
      s = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(g.to - g.from) || 1)) - 1);
    const n = g.to + (e.key === 'ArrowUp' ? s : -s);
    if (canAim(g, n)) retarget(g, n);
    change();
  }
});
