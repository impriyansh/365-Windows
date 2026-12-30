/* ---------- Keeping it on a phone ---------- */
// These only matter on the public web page. Inside Claude, or opened as a file, there is nothing to install.
const WEB = !window.claude && /^https?:$/.test(location.protocol),
  UA = navigator.userAgent;
const IPHONE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
  INAPP = /Instagram|FBAN|FBAV|Threads|Barcelona/.test(UA);
const INSTALLED = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installAsk = null; // Chrome hands us its own install button
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installAsk = e;
  // The steps are already on screen, so swap them for the one-tap button.
  if (box.open && box.querySelector('.homestep')) phoneBox(!!box.querySelector('.homestep.first'));
});
addEventListener('appinstalled', () => {
  remember('365-phone', '1');
  if (!busy()) render();
});
const SHARE =
  '<svg class="share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M8 10H5.5v11h13V10H16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// "first" is true when it opens by itself, the first time someone visits.
function phoneBox(first) {
  // Has anything been written down yet? On iPhone the home screen app starts empty, so it has to be carried over.
  const has =
    !example &&
    !!mine &&
    mine.goals.length +
      mine.dreams.length +
      mine.habits.length +
      mine.dump.length +
      mine.wins.length +
      mine.money.log.length +
      Object.keys(mine.days).length >
      0;
  const steps = INAPP
    ? [
        'Tap the three dots at the top of this screen.',
        `Choose <b>Open in external browser</b>.`,
        'Then add it to your home screen from there.',
      ]
    : IPHONE
      ? [
          ...(has ? ['Tap <b>Copy my planner</b> below. The new app starts empty, so you will bring this along.'] : []),
          `Tap <b>Share</b> ${SHARE}. If you do not see it, tap the small icon in the address bar or the three dots, and it is in there.`,
          'Tap <b>Add to Home Screen</b>. If it is not in the list, tap <b>View More</b> first.',
          'Leave <b>Open as Web App</b> on if you see it, then tap <b>Add</b>.',
          has
            ? 'Open the new icon, choose <b>I have a copy</b> and paste.'
            : 'Open it from the new icon and plan there from now on.',
        ]
      : [
          'Open the browser menu, the three dots.',
          'Choose <b>Add to Home screen</b> or <b>Install</b>.',
          'Open it from the new icon. Your planner comes along.',
        ];
  show(
    `<div class="set homestep${first ? ' first' : ''}"><h2${first ? ' tabindex="-1" autofocus' : ''}>${first ? 'Add it to your home screen' : 'Keep it on your home screen'}</h2><p>It opens like an app, with its own icon, and works without internet.</p>${installAsk && !INAPP ? '' : `<ol class="how">${steps.map(x => `<li>${x}</li>`).join('')}</ol>`}<div class="row">${installAsk && !INAPP ? '<button class="go grow" data-act="install">Add it now</button>' : IPHONE && has && !INAPP ? '<button class="go grow" data-act="copystay">Copy my planner</button>' : ''}<button class="alt ${installAsk || (IPHONE && has) ? '' : 'grow'}" data-act="close">${first ? 'Not now' : has ? 'Close' : 'Got it'}</button></div></div>`,
  );
}
// The first time the link opens in a phone's own browser, offer the home screen right away.
// Doing it before anything is written down also means there is nothing to carry over on iPhone.
function offerPhone() {
  if (recall('365-offered') || recall('365-phone')) return;
  // Wait for a quiet moment: no other pop-up, no typing, no windows flying, and not in the example year.
  if (busy() || example || document.hidden || (!$('#intro').hidden && $('#intro').classList.contains('leaving')))
    return void setTimeout(offerPhone, 800);
  remember('365-offered', '1');
  phoneBox(true);
}
if (WEB && !INSTALLED && !INAPP && matchMedia('(pointer:coarse)').matches) setTimeout(offerPhone, calm ? 300 : 2600);
if (WEB && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); // makes it work offline
$('#haveCopy').hidden = !(WEB || location.protocol === 'file:');
$('#inapp').hidden = !(WEB && INAPP);
