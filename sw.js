/* Offline support: precache the whole app, serve cache-first, refresh in the background.
   Bump VERSION whenever you change any file so clients pick up the update. */
const VERSION = 'v2.0.0';
const CACHE = `dps-${VERSION}`;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/catalog.js',
  './js/theory.js',
  './js/engine.js',
  './js/app.js',
  './js/patterns/strategy.js',
  './js/patterns/observer.js',
  './js/patterns/factory-method.js',
  './js/patterns/decorator.js',
  './js/compare.js',
  './js/principles/srp.js',
  './js/principles/ocp.js',
  './js/principles/lsp.js',
  './js/principles/isp.js',
  './js/principles/dip.js',
  './js/without/strategy.js',
  './js/without/observer.js',
  './js/without/factory-method.js',
  './js/without/decorator.js',
  './js/without/diagrams.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('dps-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Navigations always get the app shell (hash routing means one page).
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then(r => r || fetch(req)));
    return;
  }
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
