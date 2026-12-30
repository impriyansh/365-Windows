/* ---------- Copies of your planner ---------- */
let downloads = null;
const COPIED = '365-copied'; // the day you last saved a copy
const lastCopy = () => recall(COPIED);
const copied = () => remember(COPIED, key(new Date()));
// After two weeks without a copy, the building page gently asks. Never inside Claude, where the account keeps it.
function needsCopy() {
  if (example || cloudOn || window.claude || !mine) return false;
  const days = Object.keys(mine.days).sort(),
    t = key(new Date()),
    from = lastCopy() || days.find(k => doneOn(k));
  if (!from) return false;
  return daysTo(from, t) >= 14;
}
async function backup() {
  const name = `365-windows-${key(new Date())}`,
    data = JSON.stringify(mine || S, null, 1);
  try {
    if (window.claude?.use) {
      if (!downloads) return toastBox('Saving a file is not available here. Use Copy as text.');
      await downloads.save({ filename: name + '.json', data });
    } else {
      // On a phone, open the share sheet, so it can go to Files, Drive, a message or yourself.
      const file = window.File && new File([data], name + '.txt', { type: 'text/plain' });
      if (matchMedia('(pointer:coarse)').matches && file && navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file], title: '365 Windows planner' });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
        a.download = name + '.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    }
    copied();
    toastBox('Your copy is saved.');
    if (page === 'building') render();
  } catch (e) {
    if (e?.name !== 'AbortError') toastBox('The file was not saved. Try Copy as text.');
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(mine || S));
    copied();
    toastBox('Copied. Paste it somewhere safe.');
    if (page === 'building') render();
  } catch {
    toastBox('Copying was blocked by the browser.');
  }
}
const toastBox = m => {
  box.close();
  toast(m);
};
