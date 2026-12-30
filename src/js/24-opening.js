/* ---------- The opening: 365 windows fly in and spell 2027 ---------- */
// Each digit is 9 windows wide and 15 tall. With the zero's corners cut off, they add up to exactly 365.
function digits() {
  const seg = { 2: [1, 0, 1, 1, 1, 0, 1], 0: [1, 1, 1, 0, 1, 1, 1], 7: [1, 0, 1, 0, 0, 1, 0] },
    out = []; // top, top left, top right, middle, bottom left, bottom right, bottom
  [2, 0, 2, 7].forEach((n, i) => {
    const s = seg[n];
    for (let y = 0; y < 15; y++)
      for (let x = 0; x < 9; x++) {
        const on =
          y < 3
            ? s[0]
            : y > 11
              ? s[6] || (s[5] && x > 5)
              : y > 5 && y < 9 && s[3]
                ? 1
                : y < 8
                  ? (x < 3 && s[1]) || (x > 5 && s[2])
                  : (x < 3 && s[4]) || (x > 5 && s[5]);
        if (on && !(n === 0 && (x === 0 || x === 8) && (y === 0 || y === 14))) out.push([i * 11 + x, y]);
      }
  });
  return out;
}
const DIG = digits();
let show27 = null;
function startIntro() {
  const el = $('#intro'),
    c = $('#tiles'),
    g = c.getContext('2d');
  el.hidden = false;
  el.className = '';
  document.body.style.overflow = 'hidden';
  $('.bar').inert = $('#nav').inert = $('#main').inert = $('#example').inert = true;
  let W,
    H,
    cell,
    ox,
    oy,
    mouse = null,
    off = 0,
    start = performance.now(),
    frame;
  const lit = new Float32Array(365).fill(1),
    ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    c.width = W * d;
    c.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    const helloH = $('.hello').offsetHeight,
      room = H - helloH;
    cell = Math.min((W * 0.9) / 42, (room * 0.74) / 15);
    ox = (W - cell * 42) / 2;
    oy = Math.max(16, (room - cell * 15) / 2);
  };
  fit();
  const onSize = () => fit();
  addEventListener('resize', onSize);
  const move = e => {
    mouse = [e.clientX, e.clientY];
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerdown', move);
  const tile = (x, y, w, h, turn, light) => {
    const f = Math.cos(turn);
    g.save();
    g.translate(x, y);
    g.scale(Math.max(0.06, Math.abs(f)), 1);
    g.fillStyle = f < 0 ? '#e9d9c0' : '#fff';
    g.fillRect(-w / 2, -h / 2, w, h);
    if (f > 0) {
      const b = Math.max(1, w * 0.1);
      g.fillStyle = light > 0.6 ? '#ffd043' : light > 0.3 ? '#e79a3f' : '#8f2d1b';
      g.fillRect(-w / 2 + b, -h / 2 + b, w - 2 * b, h - 3 * b);
      if (light > 0.6) {
        g.fillStyle = '#fff0b3';
        g.fillRect(-w / 2 + b, -h / 2 + b, w * 0.3, h - 3 * b);
      }
    }
    g.restore();
  };
  let land = null,
    landAt = 0;
  const loop = now => {
    const t = calm ? 9 : (now - start) / 1000;
    g.clearRect(0, 0, W, H);
    // The page may have been redrawn since takeoff, so point at the new windows. Same order: ground floor up.
    if (land && !land[0].el.isConnected)
      [...document.querySelectorAll('.pane:not(.off)')]
        .map(p => {
          const r = p.getBoundingClientRect();
          return { p, x: r.left, y: r.top + r.height / 2 };
        })
        .sort((a, b) => b.y - a.y || a.x - b.x)
        .forEach((r, i) => {
          if (land[i]) land[i].el = r.p;
        });
    // The building rises on the same clock as the windows, so a redraw or a closing keyboard cannot make it jump.
    if (land) {
      const h = $('.house'),
        k = clamp((now - landAt + 250) / 800, 0, 1);
      if (h) h.style.transform = k < 1 ? `translateY(${(1 - k) ** 3 * 1.05 * H}px)` : '';
    }
    for (let i = 0; i < 365; i++) {
      const [dx, dy] = DIG[i],
        tx = ox + (dx + 0.5) * cell,
        ty = oy + (dy + 0.5) * cell,
        u = i / 365;
      if (land) {
        // flying from the digits to the building
        const k = ease(clamp(((now - landAt) / 1000 - u * 0.55) / 0.75, 0, 1)),
          r = land[i];
        if (k >= 1) {
          r.el.style.opacity = 1;
          continue;
        }
        tile(
          tx + (r.x - tx) * k,
          ty + (r.y - ty) * k - Math.sin(k * Math.PI) * 70,
          cell * 0.86 + (r.w - cell * 0.86) * k,
          cell * 0.86 + (r.h - cell * 0.86) * k,
          k * Math.PI * 2,
          1,
        );
        continue;
      }
      const k = ease(clamp((t - 0.75 - (dx / 42) * 0.6) / 0.9, 0, 1)),
        row = i % 5,
        a = u * 11 + t * 2.6; // a ribbon that curls through the sky
      const rx = W * (1.35 - t * 0.62 + u * 0.95 - 0.35),
        z = Math.cos(a),
        ry = H * 0.36 + Math.sin(a) * H * 0.19 + (row - 2) * cell * (1.05 + z * 0.3),
        rs = cell * (0.95 + z * 0.35);
      if (mouse && Math.hypot(tx - mouse[0], ty - mouse[1]) < cell * 2.2) lit[i] = 0;
      else lit[i] = Math.min(1, lit[i] + 0.012);
      const pop = Math.sin(clamp(1 - lit[i], 0, 1) * Math.PI);
      tile(
        rx + (tx - rx) * k,
        ry + (ty - ry) * k - pop * 5,
        rs + (cell * 0.86 - rs) * k,
        rs + (cell * 0.86 - rs) * k,
        (1 - k) * a + (k > 0.99 ? pop * 0.8 : 0),
        lit[i],
      );
    }
    if (land && now - landAt > 1400) return finish();
    frame = requestAnimationFrame(loop);
  };
  const finish = () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', onSize);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerdown', move);
    el.hidden = true;
    $('#main').classList.remove('wait', 'moving');
    document.querySelectorAll('.pane').forEach(p => (p.style.opacity = ''));
    document.body.style.overflow = '';
    $('.bar').inert = $('#nav').inert = $('#main').inert = $('#example').inert = false;
    show27 = null;
    setTimeout(freshStrip, 100);
  };
  show27 = () => {
    if (land) return;
    go('building');
    if (page !== 'building') {
      page = 'building';
    }
    render();
    scrollTo(0, 0);
    if (calm) return finish();
    land = [...document.querySelectorAll('.pane:not(.off)')].map(p => {
      const r = p.getBoundingClientRect();
      return { el: p, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    });
    // Fill from the ground floor up.
    land.sort((a, b) => b.y - a.y || a.x - b.x);
    landAt = performance.now() + 250;
    $('#main').classList.add('wait', 'moving');
    el.classList.add('leaving');
    setTimeout(freshStrip, 60);
  };
  frame = requestAnimationFrame(loop);
}
const leaveIntro = () => show27?.();
// The sun moves up with the page, so it never peeks out from behind the building.
addEventListener(
  'scroll',
  () => {
    $('.orb').style.translate = `0 ${-scrollY}px`;
  },
  { passive: true },
);
// When the phone keyboard opens, pop-ups shrink to the space that is left, so their buttons stay in reach.
const roomLeft = () => {
  const v = visualViewport,
    r = document.documentElement.style;
  r.setProperty('--room', v.height + 'px');
  r.setProperty('--lift', v.offsetTop + 'px');
  document.documentElement.classList.toggle('typing', innerHeight - v.height > 120);
};
if (window.visualViewport) {
  // iPhone tells us the new height a moment before the new position, so wait for both before moving a pop-up.
  let soon;
  const later = () => {
    clearTimeout(soon);
    if (document.documentElement.classList.contains('typing')) roomLeft();
    else soon = setTimeout(roomLeft, 70);
  };
  roomLeft();
  visualViewport.addEventListener('resize', later);
  visualViewport.addEventListener('scroll', later);
}
