const CACHE = 'lissone-rosso-aquilotti-v4';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './squadra-banner.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // La pagina stessa non va mai presa dalla cache HTTP di iOS (che altrimenti
  // la considera "fresca" per minuti/ore): per il documento HTML forziamo
  // sempre una richiesta di rete reale, poi aggiorniamo la cache offline.
  const isDoc = e.request.mode === 'navigate' || e.request.destination === 'document';
  const req = isDoc ? new Request(e.request.url, { cache: 'no-store' }) : e.request;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
