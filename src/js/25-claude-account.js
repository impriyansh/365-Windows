/* ---------- Saving to your Claude account, only when the page runs inside Claude ---------- */
(async () => {
  const use = window.claude?.use;
  if (!use) return;
  use('downloads')
    .then(d => (downloads = d))
    .catch(() => {});
  try {
    const [db, user] = await Promise.all([use('db'), use('user')]);
    const me = db && user && (await user.id());
    if (!me) return;
    const doc = db.doc(`data/users/${me}/planner`);
    let ready = false,
      sending = false,
      again = false;
    const send = async () => {
      if (sending) {
        again = true;
        return;
      }
      sending = true;
      try {
        await doc.set({ at: mine.at, json: JSON.stringify(mine) });
      } catch {
        cloudOn = false;
      }
      sending = false;
      if (again) {
        again = false;
        send();
      }
    };
    let wait;
    push = () => {
      if (ready) {
        clearTimeout(wait);
        wait = setTimeout(send, 600);
      }
    };
    doc.onSnapshot(
      snap => {
        if (snap.metadata?.fromCache) return; // an old copy, wait for the real one
        const first = !ready;
        ready = cloudOn = true;
        let there = null;
        if (snap.exists)
          try {
            there = tidy(JSON.parse(snap.data().json));
          } catch {}
        // Something is saved there that we cannot read, maybe from a newer version. Leave it alone.
        if (snap.exists && !there) {
          ready = cloudOn = false;
          return;
        }
        // On a new device the saved year always wins over the empty one that was just made.
        if (there && ((first && firstVisit) || there.at > (mine?.at || 0))) {
          mine = there;
          try {
            localStorage.setItem(STORE, JSON.stringify(mine));
          } catch {}
          if (!example) {
            S = mine;
            if (first && firstVisit) toast('Found your saved year.');
            catchUp();
          }
          firstVisit = false;
        } else if (mine && (!there || mine.at > there.at)) push();
      },
      () => {
        cloudOn = false;
      },
    );
  } catch {}
})();
// If the planner is open in two tabs, keep them the same.
addEventListener('storage', e => {
  if (e.key?.startsWith(PIC)) {
    delete pics[e.key.slice(PIC.length)]; // the other tab changed this photo, so look it up again
    if (!busy()) render();
    return;
  }
  if (e.key !== STORE) return;
  const s = read();
  if (!s || s.at <= (mine?.at || 0)) return;
  mine = s;
  if (example) return; // the example year stays on screen, but yours is up to date behind it
  S = s;
  catchUp();
});

addEventListener('hashchange', route);
let lastW = innerWidth;
addEventListener('resize', () => {
  if (lastW < 760 !== innerWidth < 760 && !busy()) render();
  lastW = innerWidth;
});
route();
if (!mine) startIntro();
