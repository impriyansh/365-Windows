/* ---------- The roof garden: every habit grows a plant ---------- */
// How many days of a habit it takes to reach each size.
const GROW = [1, 7, 21, 60, 120];
const kept = h => Object.values(S.days).filter(d => d.hab[h.id]).length;
const grown = n => GROW.filter(x => n >= x).length;
// A pot with a plant in it. "kind" picks the shape, "s" is the size from 0 (just a seed) to 5 (in full bloom).
function plant(kind, s, color) {
  const top = 74 - s * 11, // where the plant ends
    leaf = (x, y, r, side) =>
      `<ellipse cx="${x + side * r}" cy="${y}" rx="${r}" ry="${r * 0.45}" transform="rotate(${side * -28} ${x} ${y})" fill="#3f9b5f"/>`,
    stem = `<path d="M30 76V${top}" stroke="#2c7a4b" stroke-width="3.500" stroke-linecap="round"/>`,
    leaves = [...Array(Math.min(s, 3)).keys()].map(i => leaf(30, 70 - i * 11, 9, i % 2 ? 1 : -1)).join(''),
    spots = [
      [30, -6],
      [20, 1],
      [40, 1],
      [25, 11],
      [36, 11],
    ];
  let head = '';
  if (s > 2) {
    const r = s * 2.2;
    if (kind % 4 === 0)
      // a sunflower
      head = `${[...Array(8).keys()].map(i => `<ellipse cx="30" cy="${top - r * 0.9}" rx="${r * 0.42}" ry="${r * 0.75}" transform="rotate(${i * 45} 30 ${top})" fill="${color}"/>`).join('')}<circle cx="30" cy="${top}" r="${r * 0.55}" fill="#7a4419"/>`;
    if (kind % 4 === 1)
      // a tulip
      head = `<path d="M${30 - r} ${top - r}q${r * 0.5} ${r * 0.6} ${r} 0 ${r * 0.5} ${r * 0.6} ${r} 0v${r}a${r} ${r} 0 0 1-${2 * r} 0z" fill="${color}"/>`;
    if (kind % 4 === 2)
      // a small tree with fruit
      head = `<circle cx="30" cy="${top + 2}" r="${r * 1.7}" fill="#3f9b5f"/><circle cx="${30 - r}" cy="${top + r}" r="${r}" fill="#2f8450"/>${spots
        .slice(0, s)
        .map(([x, y]) => `<circle cx="${30 + (x - 30) * 0.9}" cy="${top + y}" r="3" fill="${color}"/>`)
        .join('')}`;
    if (kind % 4 === 3)
      // a stalk full of little bells
      head =
        [0, 1, 2, 3]
          .map(i => `<circle cx="${30 + (i % 2 ? 6 : -6)}" cy="${top + i * 6 - 4}" r="${r * 0.42}" fill="${color}"/>`)
          .join('') + `<circle cx="30" cy="${top - 8}" r="${r * 0.36}" fill="${color}"/>`;
  } else if (s) head = `<circle cx="30" cy="${top}" r="${1.5 + s}" fill="#6bbf6e"/>`;
  return `<svg viewBox="0 0 60 100" aria-hidden="true">${s ? stem + leaves + head : ''}<path d="M16 76h28l-4 24H20z" fill="#f3e2c7"/><path d="M13 73h34v7H13z" fill="#fff3dc"/>${s ? '' : '<ellipse cx="30" cy="73" rx="11" ry="3" fill="#6b4226"/>'}</svg>`;
}
const plantOf = (h, i) => plant(i, grown(kept(h)), BULBS[i % BULBS.length]);
// The plants that stand on the building.
const roofPlants = () =>
  S.habits.length
    ? `<div class="beds">${S.habits
        .slice(0, 8)
        .map(
          (h, i) =>
            `<button data-act="go" data-p="habits" title="${esc(h.n)}: ${plural(kept(h), 'day')}" aria-label="${esc(h.n)}, ${plural(kept(h), 'day')} so far">${plantOf(h, i)}</button>`,
        )
        .join('')}</div>`
    : '';
// The same plants up close, on the Habits page.
const gardenCard = () =>
  S.habits.length
    ? `<section class="card garden"><h2>Your roof garden</h2><p class="soft">Each habit is a plant. It grows on the days you keep it, and it never shrinks.</p><div class="pots">${S.habits
        .map((h, i) => {
          const n = kept(h),
            next = GROW.find(x => x > n);
          return `<div>${plantOf(h, i)}<b>${esc(h.n)}</b><small>${next ? `${n ? plural(next - n, 'more day') + ' until it grows' : 'Keep it once and it sprouts'}` : 'In full bloom'}</small></div>`;
        })
        .join('')}</div></section>`
    : '';
