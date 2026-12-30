/* ---------- The look of the day ---------- */
let woken = false;
const TRAFFIC =
  '<svg class="bus" viewBox="0 0 120 54"><path d="M4 8a6 6 0 0 1 6-6h98a8 8 0 0 1 8 7l2 34H4z" fill="#ffd65a"/><path d="M12 10h18v14H12zM35 10h18v14H35zM58 10h18v14H58zM82 10h26l1.500 20H82z" fill="#17616b"/><path d="M4 32h113v5H4z" fill="#bd4129"/><circle cx="26" cy="44" r="8" fill="#17323a"/><circle cx="92" cy="44" r="8" fill="#17323a"/><circle cx="26" cy="44" r="3" fill="#d8cbb3"/><circle cx="92" cy="44" r="3" fill="#d8cbb3"/></svg><svg class="bike" viewBox="0 0 60 54"><g fill="none" stroke="#17323a" stroke-width="2.500"><circle cx="13" cy="42" r="9"/><circle cx="46" cy="42" r="9"/><path d="M13 42l10-14h18l5 14M23 28l8 14 10-14M41 28l-2-7h5"/></g><path d="M22 27l6-15 9 4 5 6-2 2-6-4-3 9 2 11h-3l-4-12z" fill="#b84a72"/><circle cx="35" cy="8" r="5" fill="#c98d62"/><path d="M29 7a6 6 0 0 1 12-1z" fill="#ffd65a"/></svg>';
// Other views, picked with the button on the home page. Everything is drawn here, there are no photos.
const many = (n, f) => [...Array(n).keys()].map(f).join('');
// Numbers that look random but are the same every time.
const mix = (i, n) => (((i * 7919 + 131) % 104729) * 31) % n;
const falling = (n, cls) =>
  many(
    n,
    i =>
      `<i class="${cls}" style="left:${mix(i, 100)}%;animation-delay:-${mix(i + 40, 24)}s;animation-duration:${14 + mix(i + 9, 12)}s;scale:${0.6 + mix(i + 3, 9) / 10}"></i>`,
  );
const canvas = inside =>
  `<svg class="view-art" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMax slice">${inside}</svg>`;
const cherry = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0c2-34-2-52-26-74l6-4c14 10 20 20 24 32 2-20 8-34 24-46l5 4C12-68 8-40 10 0z" fill="#5b2f45"/><g fill="#f7a9c0"><circle cx="-34" cy="-90" r="30"/><circle cx="2" cy="-112" r="38"/><circle cx="38" cy="-92" r="30"/></g><g fill="#ffd0dc"><circle cx="-22" cy="-104" r="17"/><circle cx="16" cy="-122" r="19"/><circle cx="44" cy="-100" r="12"/></g></g>`;
const pine = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0h8v14h-8z" fill="#5a3b2c"/><path d="M0-96 26-52H14l22 30H20L42 4h-84l22-26h-16l22-30h-12z" fill="#2f6a6c"/><path d="M0-96 26-52H14l5 7q-19-10-38 0l5-7h-12zM-30-10q30-14 60 0l12 14h-84z" fill="#fff"/></g>`;
const lamp = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="30" fill="#ffb84d" opacity=".22"/><path d="M-11-14h22l3 26h-28z" fill="#ffb04a"/><path d="M-6-14h12l1 26H-7z" fill="#ffe08a"/></g>`;
const SCENES = [
  null,
  {
    mood: 'evening',
    top: '#6d3a66',
    draw: () =>
      canvas(
        `<path d="M0 620V360q180-70 360-30t330-20 360 10 390-40v340z" fill="#d987a3"/><path d="M390 500 780 66q40-30 80 0l390 434z" fill="#8b6a9c"/><path d="M644 217 780 66q40-30 80 0l136 151-38-14-32 36-36-40-42 48-38-46-44 34-30-32z" fill="#c3a3c4"/><path d="M0 620V450q240-60 520-10t500-10 420 0v190z" fill="#b86a8c"/>${[60, 210, 1330, 1180].map((x, i) => cherry(x, 480 + (i % 2) * 22, 1.5 + (i % 3) * 0.25)).join('')}<path d="M0 620v-90q360-50 720-14t720-10v114z" fill="#6f9a72"/>`,
      ) + falling(18, 'petal'),
  },
  {
    mood: 'day',
    top: '#0d5f74',
    draw: () =>
      canvas(
        `<circle cx="850" cy="150" r="66" fill="#fff0b3"/><path d="M0 300h1440v320H0z" fill="#1c8c9c"/><path d="M740 330h220M770 356h160M800 384h100" stroke="#fff0b3" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M0 620V210q60-40 130-20 60 20 90 70l70 30 40 60 60 40v230z" fill="#d8a66a"/><path d="M0 210q60-40 130-20 60 20 90 70l-40-6-40 14-60-20-80 16z" fill="#5f9d63"/>${[
          [40, 150, '#fff3dc'],
          [92, 132, '#f7b7a3'],
          [142, 166, '#ffd65a'],
        ]
          .map(
            ([x, y, c]) =>
              `<path d="M${x} ${y}h40v52h-40z" fill="${c}"/><path d="M${x - 5} ${y}l25-20 25 20z" fill="#bd4129"/><path d="M${x + 14} ${y + 16}h12v14h-12z" fill="#17616b"/>`,
          )
          .join(
            '',
          )}<path d="M0 430q60-16 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v190H0z" fill="#157684"/><path d="M0 620v-80q360-70 760-20t680-30v130z" fill="#f2d49b"/>`,
      ) +
      `<svg class="boat" viewBox="0 0 80 70"><path d="M8 52h64l-10 14H18z" fill="#bd4129"/><path d="M40 4v46M44 8l24 38H44zM36 16v30H16z" fill="#fff" stroke="#17323a" stroke-width="1.500"/></svg><svg class="boat two" viewBox="0 0 80 70"><path d="M8 52h64l-10 14H18z" fill="#17616b"/><path d="M40 4v46M44 8l24 38H44zM36 16v30H16z" fill="#ffd65a" stroke="#17323a" stroke-width="1.500"/></svg>`,
  },
  {
    mood: 'night',
    top: '#1b1746',
    draw: () =>
      canvas(
        `<circle cx="850" cy="120" r="54" fill="#fff3cf"/><path d="M0 620V330q200-110 420-50t430-40 590 60v320z" fill="#3c2c6d"/><path d="M0 400h1440v220H0z" fill="#2b2360"/>${many(
          17,
          i => {
            const x = 20 + i * 86,
              h = 34 + mix(i, 34);
            return `<path d="M${x} 404v-${h}l28-20 28 20v${h}z" fill="#1a1440"/><path d="M${x + 12} ${404 - h + 8}h10v13h-10zM${x + 34} ${404 - h + 8}h10v13h-10z" fill="#ffc861"/><path d="M${x + 12} 416h10v36h-10zM${x + 34} 416h10v36h-10z" fill="#ffc861" opacity=".28"/>`;
          },
        )}<path d="M780 430h140M800 452h100M825 474h50" stroke="#fff3cf" stroke-width="6" stroke-linecap="round" opacity=".5"/>${[
          [120, 210, 1],
          [330, 120, 0.8],
          [470, 70, 0.9],
          [700, 150, 0.7],
          [1180, 190, 1.2],
          [1330, 90, 0.9],
          [990, 210, 0.8],
        ]
          .map(a => lamp(...a))
          .join('')}<path d="M0 620v-60q360-40 720-6t720-14v80z" fill="#15103a"/>`,
      ) + falling(12, 'glowup'),
  },
  {
    mood: 'day',
    top: '#2c5570',
    draw: () =>
      canvas(
        `<path d="M0 620V340l180-150 150 130 150-110 130 110 230-240 260 270 110-140 230 190v220z" fill="#8fb6c8"/><path d="m840 80 92 96-40-10-30 34-36-34-34 24-26-32zM1210 210l54 46-30-4-22 16-22-18-22 2zM180 190l62 52-30-4-26 14-24-16-30 2z" fill="#b9d3df"/><path d="M0 620V420q260-90 560-30t880-20v250z" fill="#d6e8ee"/>${[
          [40, 470, 1.2],
          [140, 500, 1.6],
          [250, 480, 1.1],
          [620, 470, 0.9],
          [1170, 480, 1.2],
          [1290, 505, 1.7],
          [1400, 480, 1.3],
        ]
          .map(a => pine(...a))
          .join('')}<path d="M0 620v-110q360-60 760-10t680-20v140z" fill="#dbe9ef"/>`,
      ) + falling(30, 'flake'),
  },
];
// The sky follows the real clock: morning, day, evening, night.
let mood = '',
  scene = 0;
function light() {
  const h = new Date().getHours(),
    m = SCENES[S.scene]?.mood || (h < 6 || h > 20 ? 'night' : h < 10 ? 'morning' : h < 17 ? 'day' : 'evening');
  if (m !== mood || S.scene !== scene) {
    scene = S.scene;
    document.body.dataset.scene = scene;
    $('#scene').innerHTML = SCENES[scene]?.draw() || '';
    document.body.dataset.sky = mood = m;
    skyTop();
  }
}
function skyTop() {
  // The strip behind the clock on a phone takes the color of the top of the sky.
  const top =
    page === 'wins'
      ? '#0a2c3a'
      : SCENES[S.scene]
        ? SCENES[S.scene].top
        : mood === 'night'
          ? '#0a2c3a'
          : mood === 'morning'
            ? '#2a6283'
            : mood === 'day'
              ? '#14668a'
              : '#17616b';
  document.body.style.backgroundColor = top;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', top);
}
function dress() {
  light();
  skyTop();
  const p = PAINT[S.paint] || PAINT[0],
    r = document.documentElement.style;
  ['--wall', '--shade', '--dark', '--base'].forEach((n, i) => r.setProperty(n, p[i + 1]));
  const b = $('#sound');
  b.setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on');
  b.title = S.sound ? 'Sound is on' : 'Sound is off';
  b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/>${S.sound ? '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>' : '<path d="m17 9.500 5 5m0-5-5 5"/>'}</svg>`;
}
function dayWindow(k) {
  const n = doneOn(k),
    l = level(n),
    s = ['Still dark', 'It is on', 'Getting brighter', 'Full glow'][l];
  return `<div class="mywindow" role="img" aria-label="${s}, ${plural(n, 'thing')} done"><i class="l${l}"></i><span>${s}</span></div>`;
}
