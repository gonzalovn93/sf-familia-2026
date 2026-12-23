/* ============================================================================
 *  Offline-first Service Worker for SF Familia 2026/27
 *  - Pre-caches the entire app shell, fonts, and couple photo (~350 KB total)
 *    so the map, itinerary, checklist, and stamps work even in Muir Woods or
 *    on the plane with zero signal.
 *  - Never intercepts Supabase live sync requests.
 * ==========================================================================*/

const CACHE_NAME = 'sf-familia-__BUILD_HASH__';
const PRECACHE_URLS = /*__PRECACHE_LIST__*/ [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/gonza-anita.jpg',
  './assets/icon-192.png',
  './assets/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin static files; never touch Supabase or external APIs.
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first so itinerary updates appear immediately when online,
  // with instant fallback to cached index.html when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))),
    );
    return;
  }

  // Static assets: cache-first, network fallback.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    }),
  );
});
