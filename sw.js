// Offline support: precache the whole app on install, then serve only that copy, so files of
// two versions never mix. VERSION is a hash of the files; npm test prints the value to set.
const VERSION = 'cpr-coach-a4b76f0b4b05';
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'src/app.js', 'src/cpr.js', 'src/protocols.js', 'src/log.js', 'src/i18n.js', 'src/art.js', 'src/triage.js', 'src/practice.js', 'src/location.js', 'src/boot.js', 'src/poster.js',
  'poster.html', 'icons/qr.svg',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(caches.open(VERSION)
    .then(cache => cache.match(request, { ignoreSearch: true }))
    .then(cached => cached || fetch(request)));
});
