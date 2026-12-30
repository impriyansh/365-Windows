/* ---------- A picture of your building to share. It shows only the lights and the name, never your notes. ---------- */
let cardBlob = null;
async function postcard() {
  try {
    await Promise.all([document.fonts.load('800 90px Signs'), document.fonts.load('600 36px Text')]);
  } catch {}
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    p = PAINT[S.paint] || PAINT[0],
    box4 = (x, y, w, h, f) => {
      g.fillStyle = f;
      g.fillRect(x, y, w, h);
    };
  c.width = 1080;
  c.height = 1920;
  const sky = g.createLinearGradient(0, 0, 0, 1920);
  [
    ['#0f4854', 0],
    ['#2f8584', 0.5],
    ['#8fbfa4', 0.78],
    ['#f6c78e', 1],
  ].forEach(([x, n]) => sky.addColorStop(n, x));
  g.fillStyle = sky;
  g.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 70; i++) {
    const x = (i * 397) % 1080,
      y = (i * 211) % 470;
    if (y > 110 && y < 350 && x > 200 && x < 880) continue;
    g.globalAlpha = 0.35 + (i % 4) / 6;
    box4(x, y, 3 + (i % 3), 3 + (i % 3), '#fff');
  }
  g.globalAlpha = 1;
  g.fillStyle = '#58a095';
  [
    [0, 1300, 150],
    [120, 1180, 120],
    [890, 1240, 110],
    [980, 1120, 100],
  ].forEach(([x, y, w]) => g.fillRect(x, y, w, 500));
  box4(0, 1674, 1080, 246, '#f6c78e');
  let lit = 0;
  const X = 90,
    W = 900,
    Y = 590,
    F = 78;
  box4(X, Y, W, F * 12 + 130, p[1]);
  box4(X + W - 26, Y, 26, F * 12 + 130, '#0000001f');
  box4(X - 14, Y - 16, W + 28, 18, '#fff3dc');
  for (let m = 0; m < 12; m++) {
    const y = Y + (11 - m) * F + 16;
    box4(X + 16, y + F - 14, W - 32, 3, p[2]);
    g.fillStyle = '#fff';
    g.font = '700 30px Signs';
    g.textAlign = 'left';
    g.fillText(MON[m], X + 20, y + 36);
    for (let i = 0; i < monthDays(YEAR, m); i++) {
      const n = level(doneOn(`${YEAR}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`)),
        x = X + 84 + i * 25.6;
      if (n) lit++;
      if (n > 1) {
        g.shadowColor = '#ffd65a';
        g.shadowBlur = n * 6;
      }
      box4(x, y, 20, 44, '#f0dfc6');
      g.shadowBlur = 0;
      box4(x + 2, y + 2, 16, 38, [p[3], '#e79a3f', '#ffc94a', '#fff0a6'][n]);
    }
  }
  const b = Y + F * 12 + 10;
  box4(X, b, W, 120, p[4]);
  for (const x of [X + 50, X + 510]) {
    box4(x, b + 34, 340, 86, '#fff0b3');
    for (let i = 0; i < 18; i++) box4(x - 10 + i * 20, b + 18, 20, 24, i % 2 ? '#1f7a7c' : '#fff');
  }
  g.fillStyle = '#e9d9c0';
  g.beginPath();
  g.roundRect(X + 418, b + 14, 64, 110, [32, 32, 0, 0]);
  g.fill();
  g.fillStyle = '#17616b';
  g.beginPath();
  g.roundRect(X + 424, b + 20, 52, 104, [26, 26, 0, 0]);
  g.fill();
  box4(X - 24, b + 120, W + 48, 18, '#d8cbb3');
  g.textAlign = 'center';
  g.fillStyle = '#ffd65a';
  let z = 84;
  const name = S.house || 'My building';
  do g.font = `850 ${(z -= 4)}px Signs`;
  while (g.measureText(name).width > 820);
  g.fillText(name, 540, Y - 52);
  box4(540 - g.measureText(name).width / 2, Y - 38, g.measureText(name).width, 5, '#e9d9c0');
  for (let i = 0; i < 5; i++)
    box4(540 - g.measureText(name).width / 2 + (i * (g.measureText(name).width - 5)) / 4, Y - 38, 5, 24, '#e9d9c0');
  g.fillStyle = '#fff';
  g.font = '850 150px Signs';
  g.fillText(lit ? `${lit} of 365` : 'Moving in', 540, 260);
  g.font = '600 42px Text';
  g.fillText(lit ? 'windows lit in my 2027' : '365 windows. Light one a day.', 540, 326);
  g.fillStyle = '#17323a';
  g.font = '800 58px Signs';
  g.fillText('365 Windows planner', 540, 1800);
  g.font = '600 34px Text';
  g.fillText('by @build.it.with.ai', 540, 1852);
  cardBlob = await new Promise(r => c.toBlob(r, 'image/png'));
  // Get the picture ready first, so the box never opens empty.
  const pic = new Image();
  pic.className = 'card-pic';
  pic.alt = `A picture of your building with ${plural(lit, 'window')} lit`;
  pic.src = c.toDataURL('image/jpeg', 0.85);
  try {
    await pic.decode();
  } catch {}
  show(
    `<div class="set"><h2>Share your building</h2><span id="cardSpot"></span><p class="soft">Sized for a story. It shows only your lights and the building's name.</p><div class="row"><button class="go grow" data-act="savecard">${matchMedia('(pointer:coarse)').matches ? 'Share it' : 'Save the picture'}</button><button class="alt" data-act="close">Close</button></div></div>`,
  );
  $('#cardSpot').replaceWith(pic);
}
async function saveCard() {
  const name = '365-windows.png';
  try {
    if (window.claude?.use) {
      if (!downloads) return toastBox('Saving is not available here. Take a screenshot instead.');
      await downloads.save({ filename: name, data: cardBlob });
    } else {
      const file = new File([cardBlob], name, { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file] });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(cardBlob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    }
    box.close();
  } catch (e) {
    if (e?.name !== 'AbortError') toastBox('The picture was not saved. A screenshot works too.');
  }
}
