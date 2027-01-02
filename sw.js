// Az alkalmazás net nélkül is megnyílik. Mindig a friss változatot próbálja, hiba esetén a mentettet adja.
const CACHE = 'hfc-d2-v2.3';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './hfc_hatter.webp',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('hfc-d2-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const own = url.origin === location.origin || ['unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.host);
  if (e.request.method !== 'GET' || !own || url.searchParams.has('check')) return; // a verzióellenőrzés mindig a hálózatra megy
  e.respondWith(
    fetch(e.request, url.origin === location.origin ? { cache: 'no-cache' } : undefined).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
