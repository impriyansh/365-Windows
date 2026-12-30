// Keeps a copy of the planner on the device, so it opens without internet.
// With internet, people always get the newest version.
const NAME = '365-windows-1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // Only clear out our own old copies. Other pages on the same address keep theirs.
  e.waitUntil(
    caches
      .keys()
      .then(all => Promise.all(all.filter(n => n.startsWith('365-windows-') && n !== NAME).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});
// The planner itself is kept under './'. Anything else, like an icon opened on its own, is kept under its own name.
const place = r => (r.mode === 'navigate' && /\/(index\.html)?$/.test(new URL(r.url).pathname) ? './' : r);
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(NAME).then(c => c.put(place(e.request), copy)));
        }
        return r;
      })
      .catch(
        async () =>
          (await caches.match(place(e.request))) ||
          (e.request.mode === 'navigate' && (await caches.match('./'))) ||
          Response.error(),
      ),
  );
});
