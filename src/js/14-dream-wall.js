/* ---------- The dream wall: posters of what you want from the year ---------- */
// Photos are saved one by one next to the planner, so typing never has to save them all again.
const PIC = '365-pic-';
const isPic = s =>
  typeof s === 'string' && s.length < 200000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const pics = Object.create(null); // photos we have open, and the ones a blocked browser would not save
function picOf(i) {
  if (pics[i] === undefined) {
    let p = null;
    try {
      p = localStorage.getItem(PIC + i);
    } catch {}
    pics[i] = isPic(p) ? p : null;
  }
  return pics[i];
}
function keepPic(i, data) {
  pics[i] = data;
  if (example) return true;
  try {
    localStorage.setItem(PIC + i, data);
    return true;
  } catch {
    return false;
  }
}
function dropPic(i) {
  pics[i] = null;
  if (example) return;
  try {
    localStorage.removeItem(PIC + i);
  } catch {}
}
// Photos of posters that are gone are cleared out the next time the planner opens. Until then, Undo can bring them back.
function tidyPics() {
  if (!mine) return;
  try {
    for (const k of Object.keys(localStorage))
      if (k.startsWith(PIC) && !mine.dreams.some(d => PIC + d.id === k)) localStorage.removeItem(k);
  } catch {}
}
tidyPics();
// Everything a copy needs: the planner and its photos.
function packed() {
  const s = mine || S,
    p = {};
  for (const d of s.dreams) if (picOf(d.id)) p[d.id] = picOf(d.id);
  return Object.keys(p).length ? { ...s, pics: p } : s;
}
const unpackPics = p => {
  let good = true;
  for (const [i, data] of Object.entries(p || {})) if (isPic(data) && !keepPic(i, data)) good = false;
  return good;
};
// Makes a photo small enough to keep: at most 640 dots on the long side.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas'),
      f = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * f);
    c.height = Math.round(img.naturalHeight * f);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    let q = 0.82,
      out = c.toDataURL('image/jpeg', q);
    while (out.length > 90000 && q > 0.3) out = c.toDataURL('image/jpeg', (q -= 0.12));
    return isPic(out) ? out : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
// Posters we drew ourselves, for dreams without a photo. Each is 240 wide and 180 tall.
const POSTER = [
  [
    'Sea',
    '<path d="M0 0h240v180H0z" fill="#ffd9a0"/><circle cx="170" cy="62" r="26" fill="#ff8f5c"/><path d="M0 92h240v88H0z" fill="#1f8a9b"/><path d="M150 98h42M140 108h62M156 118h30" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/><path d="M58 112h58l-10 16H70z" fill="#8f2d1b"/><path d="M86 48v60M90 52l26 50H90zM82 62v40H60z" fill="#fff" stroke="#17323a" stroke-width="2"/><path d="M0 150q30-12 60 0t60 0 60 0 60 0v30H0z" fill="#17616b"/>',
  ],
  [
    'Mountains',
    '<path d="M0 0h240v180H0z" fill="#8fd0de"/><circle cx="48" cy="44" r="18" fill="#fff3c4"/><path d="M-10 150 78 48l62 84 42-52 78 92z" fill="#3b6f86"/><path d="m78 48 24 32-12-3-10 9-11-8-14 1zM182 80l17 19-9-2-9 6-12-7z" fill="#fff"/><path d="M0 138q60-24 120-4t120-6v52H0z" fill="#39774a"/><path d="M0 180q70-44 130-26" stroke="#ffe3b0" stroke-width="5" fill="none" stroke-dasharray="9 9"/>',
  ],
  [
    'Northern lights',
    '<path d="M0 0h240v180H0z" fill="#10264a"/><path d="M-6 96C40 20 84 120 126 52s76-20 124-50v44c-52 26-84-8-122 56S40 80-6 140z" fill="#4fd6a3" opacity=".75"/><path d="M-6 60C44 6 90 86 134 26s70-10 116-34v20c-46 24-78-4-116 48S40 46-6 96z" fill="#a58bf0" opacity=".6"/><path d="M30 26h2M70 14h2M160 90h2M206 74h2M20 118h2M196 28h2" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M0 150l40-30 34 24 46-34 50 38 34-20 36 24v28H0z" fill="#081730"/><path d="M108 156h36v-18l-18-14-18 14z" fill="#bd4129"/><path d="M120 144h10v12h-10z" fill="#ffd65a"/>',
  ],
  [
    'Up in the air',
    '<path d="M0 0h240v180H0z" fill="#bfe3ec"/><path d="M120 18c34 0 50 24 50 48 0 28-30 44-38 62h-24c-8-18-38-34-38-62 0-24 16-48 50-48z" fill="#e0544a"/><path d="M120 18c14 0 20 24 20 48 0 28-10 44-13 62h-14c-3-18-13-34-13-62 0-24 6-48 20-48z" fill="#ffd65a"/><path d="M109 130l2 12m20-12-2 12" stroke="#5a1b10" stroke-width="2"/><path d="M108 142h24v14a4 4 0 0 1-4 4h-16a4 4 0 0 1-4-4z" fill="#8a5a2b"/><path d="M12 60a11 11 0 0 1 12-14 17 17 0 0 1 31 3 9 9 0 0 1 5 11zM178 122a10 10 0 0 1 11-13 15 15 0 0 1 28 3 8 8 0 0 1 5 10z" fill="#fff"/><path d="M0 168q60-16 120-6t120-6v24H0z" fill="#6aa86c"/>',
  ],
  [
    'Music',
    '<path d="M0 0h240v180H0z" fill="#f2b5a7"/><circle cx="120" cy="90" r="74" fill="#f8cfc2"/><g transform="rotate(38 120 90)"><path d="M114 4h12v74h-12z" fill="#5a1b10"/><path d="M110-6h20v16h-20z" fill="#17323a"/><path d="M120 66c26 0 30 16 24 30 14 10 18 24 14 38-4 16-20 24-38 24s-34-8-38-24c-4-14 0-28 14-38-6-14-2-30 24-30z" fill="#c9702c"/><circle cx="120" cy="104" r="13" fill="#17323a"/><path d="M104 138h32" stroke="#17323a" stroke-width="5"/><path d="M117 8v130M123 8v130" stroke="#ffe3b0" stroke-width="1.200"/></g><path d="M34 62v-26l18-5v26M30 62a5 4 0 1 0 5-3M48 57a5 4 0 1 0 5-3" fill="#17616b" stroke="#17616b" stroke-width="3"/>',
  ],
  [
    'A finish line',
    '<path d="M0 0h240v180H0z" fill="#ffc94a"/><path d="M84 0h30l16 74h-24zM156 0h-30l-16 74h24z" fill="#2a6ba8"/><path d="M98 0h10l16 74h-8zM142 0h-10l-16 74h8z" fill="#fff"/><circle cx="120" cy="112" r="48" fill="#bd4129"/><circle cx="120" cy="112" r="38" fill="#fff0b3"/><path d="m120 84 8.500 18 19.500 2.600-14.300 13.600 3.600 19.400L120 128l-17.300 9.600 3.600-19.400L92 104.600l19.500-2.600z" fill="#e79a3f"/>',
  ],
  [
    'A garden',
    '<path d="M0 0h240v180H0z" fill="#e3f1dc"/><circle cx="198" cy="38" r="17" fill="#ffd65a"/><path d="M0 134h240v46H0z" fill="#8a5a2b"/><path d="M52 138V72M120 138V46M188 138V82" stroke="#2c7a4b" stroke-width="5"/><path d="M52 104c-22 0-26-14-26-20 16 0 26 6 26 20 0-14 10-20 26-20 0 6-4 20-26 20M120 92c-24 0-30-16-30-24 18 0 30 8 30 24 0-16 12-24 30-24 0 8-6 24-30 24M188 112c-20 0-24-12-24-18 14 0 24 6 24 18 0-12 10-18 24-18 0 6-4 18-24 18" fill="#3f9b5f"/><circle cx="52" cy="64" r="15" fill="#e0544a"/><path d="M120 24l7 13 15-3-3 15 12 9-14 6v15l-17-7-17 7V64l-14-6 12-9-3-15 15 3z" fill="#e0719a"/><circle cx="120" cy="54" r="9" fill="#ffd65a"/><circle cx="188" cy="74" r="13" fill="#e79a3f"/>',
  ],
  [
    'A home',
    '<path d="M0 0h240v180H0z" fill="#cfe3f2"/><path d="M0 142q60-18 120-8t120-6v52H0z" fill="#6aa86c"/><path d="M64 80h112v72H64z" fill="#fff3dc"/><path d="M52 84 120 32l68 52z" fill="#bd4129"/><path d="M150 40h14v28h-14z" fill="#8f2d1b"/><path d="M106 110h28v42h-28z" fill="#17616b"/><circle cx="128" cy="132" r="2.500" fill="#ffd65a"/><path d="M76 96h22v22H76zM142 96h22v22h-22z" fill="#ffd65a"/><path d="M87 96v22M76 107h22M153 96v22M142 107h22" stroke="#fff3dc" stroke-width="2.500"/><path d="M206 146v-34" stroke="#5a1b10" stroke-width="5"/><circle cx="206" cy="98" r="22" fill="#39774a"/>',
  ],
];
const poster = i =>
  `<svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${POSTER[i][1]}</svg>`;
const picture = d => (picOf(d.id) ? `<img src="${picOf(d.id)}" alt="">` : poster(d.art));
const WISHES = [
  ['Swim in the sea', 0],
  ['See the northern lights', 2],
  ['Learn a whole song', 4],
  ['Finish a race', 5],
];
const MOST = 24;
DRAW.dreams = () => {
  const l = S.dreams,
    n = l.filter(d => d.d).length;
  return (
    head(
      'The dream wall',
      l.length ? `${n} of ${l.length} came true so far.` : 'Put up what you want from 2027. When it happens, stamp it.',
      l.length ? '<div class="row"><button class="go lamp" data-act="newdream">Add a dream</button></div>' : '',
    ) +
    `<div class="wall">${
      l.length
        ? l
            .map(
              (d, i) =>
                `<div class="poster ${d.d ? 'true' : ''}" style="--r:${[-1.6, 1.2, -0.7, 1.8, -1.2, 0.6][i % 6]}deg"><button class="look" data-act="dream" data-id="${esc(d.id)}" data-k="dream${esc(d.id)}" aria-label="Change ${esc(d.t)}">${picture(d)}<b>${esc(d.t)}</b></button><button class="stamp" data-act="stamp" data-id="${esc(d.id)}" data-k="stamp${esc(d.id)}" aria-label="${d.d ? 'It came true' : 'Stamp it'}: ${esc(d.t)}">${d.d ? 'It came true' : 'Stamp it'}</button></div>`,
            )
            .join('')
        : `<div class="card blank"><h2>An empty wall is a good start</h2><p>What would make 2027 a year to remember? Use your own photos, or one of our posters.</p><div class="chips" style="margin-top:14px">${WISHES.map((w, i) => `<button class="alt" data-act="wish" data-n="${i}">${w[0]}</button>`).join('')}<button class="go" data-act="newdream">My own</button></div></div>`
    }</div>`
  );
};
// The pop-up for one poster. "draft" is what is on screen until you press the button.
let draft = null;
function dreamBox(d) {
  draft = d
    ? { ...d, pic: picOf(d.id), old: true }
    : { id: id(), t: '', d: false, art: S.dreams.length % POSTER.length, pic: null };
  show(
    `<form data-form="dream"><h2>${d ? 'Change this poster' : 'Add a dream'}</h2><div class="preview" id="preview"></div><label>What do you want to happen?<input name="t" maxlength="60" value="${esc(draft.t)}" placeholder="See the cherry blossoms" required ${d ? '' : 'autofocus'}></label><div><h3>Picture</h3><div class="arts">${POSTER.map((p, i) => `<button type="button" data-act="art" data-n="${i}" aria-label="${p[0]}">${poster(i)}</button>`).join('')}</div><label class="alt photo">Use my own photo<input type="file" accept="image/*" name="pic"></label><p class="soft">Photos stay on this device.</p></div><div class="row"><button class="go grow">${d ? 'Save' : 'Put it up'}</button>${d ? '<button type="button" class="alt" data-act="deldream">Take it down</button>' : ''}<button type="button" class="alt" data-act="close">Cancel</button></div></form>`,
  );
  drawDraft();
}
function drawDraft() {
  $('#preview').innerHTML = draft.pic ? `<img src="${draft.pic}" alt="">` : poster(draft.art);
  box.querySelectorAll('.arts button').forEach((b, i) => b.setAttribute('aria-pressed', !draft.pic && draft.art === i));
}
document.addEventListener('change', async e => {
  if (e.target.name !== 'pic' || !e.target.files[0]) return;
  const now = draft,
    go = box.querySelector('.go'),
    word = go.textContent;
  // A big photo takes a moment. Wait for it, so the poster never goes up without it.
  go.disabled = true;
  go.textContent = 'Getting your photo ready';
  const pic = await shrink(e.target.files[0]);
  go.disabled = false;
  go.textContent = word;
  if (now !== draft || !box.open) return;
  if (!pic) return toastIn('That picture could not be opened. Try another one.');
  draft.pic = pic;
  drawDraft();
});
const putUp = (t, art) => {
  if (S.dreams.length >= MOST) return toast('The wall is full. Take one down first.');
  S.dreams.push({ id: id(), t, d: false, art });
  note(659.25);
};
