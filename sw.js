// Service worker de la app de aforo del Parque de la Caña.
// Solo administra y limpia sus propias cachés (prefijo CACHE_PREFIX).
// Cambia CACHE_VERSION cada vez que publiques una versión nueva del HTML.
const CACHE_PREFIX = 'aforo-cana-';
const CACHE_VERSION = 'v20261210-1';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const APP_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // cache: 'reload' evita guardar una copia vieja que el navegador tenga en su caché HTTP
      .then(cache => cache.addAll(APP_ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { cacheName: CACHE_NAME, ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
