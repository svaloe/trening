// Gjør at appen virker uten nett. Henter alltid nyeste versjon når det er nett.
const LAGER = 'trening-renate-15';
const FILER = ['./', 'index.html', 'app.js', 'plan.js', 'figurer.js', 'installer.js', 'manifest.json', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(s => {
    if (s.ok || s.type === 'opaque') { const kopi = s.clone(); caches.open(LAGER).then(c => c.put(e.request, kopi)); }
    return s;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(s => s || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
