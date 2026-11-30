// ═══════════════════════════════════════════
// SERVICE WORKER — Cache-First Strategy
// Why: LifeTracker uses localStorage for data,
// so offline = fully functional if assets are cached.
// ═══════════════════════════════════════════

const CACHE_VERSION = 'lifetracker-v2';

// All static assets to pre-cache on install.
// Why: Cache everything upfront so the app works
// offline immediately after first visit.
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  // CSS
  './css/index.css',
  './css/components.css',
  './css/dashboard.css',
  './css/screens.css',
  // JS
  './js/utils.js',
  './js/store.js',
  './js/xp.js',
  './js/dashboard.js',
  './js/coding.js',
  './js/fitness.js',
  './js/reading.js',
  './js/profile.js',
  './js/analytics.js',
  './js/reminders.js',
  './js/app.js',
  // Icons
  './icons/icon.svg',
  './icons/icon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

// External resources to cache on first fetch.
// Why: Google Fonts are fetched cross-origin,
// can't pre-cache them, but we cache on first load.
const CACHEABLE_EXTERNAL = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
];

// ── Install: Pre-cache all static assets ──
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => {
        // Why: addAll is atomic — if any asset fails, entire install fails.
        // This is intentional: we want ALL assets cached or nothing.
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        // Why: Skip waiting so the new SW activates immediately,
        // not on next navigation. Critical for quick updates.
        return self.skipWaiting();
      })
  );
});

// ── Activate: Clean up old caches ──
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_VERSION)
            .map((name) => {
              // Why: Old caches waste storage and can serve stale content.
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        // Why: Claim all open tabs immediately so they use the new SW.
        return self.clients.claim();
      })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL('./index.html#reminders', self.registration.scope).href;
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      if ('focus' in client) {
        if (client.url !== target && 'navigate' in client) await client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});

// ── Fetch: Cache-first for static, network-first for external ──
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Why: Only handle GET requests. POST/PUT/DELETE
  // should always go to network (if we add API later).
  if (request.method !== 'GET') return;

  // Why: Skip chrome-extension and other non-http schemes.
  if (!url.protocol.startsWith('http')) return;

  // Check if this is an external cacheable resource (fonts, etc.)
  const isExternal = CACHEABLE_EXTERNAL.some((domain) =>
    url.hostname.includes(domain)
  );

  if (isExternal) {
    // Strategy: Stale-While-Revalidate for external resources.
    // Why: Fonts rarely change, serve cached version instantly
    // but update in background for next load.
    event.respondWith(
      caches.open(CACHE_VERSION).then((cache) => {
        return cache.match(request).then((cachedResponse) => {
          const fetchPromise = fetch(request)
            .then((networkResponse) => {
              if (networkResponse.ok) {
                cache.put(request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => {
              // Why: If network fails and no cache, return nothing.
              // Font will fall back to system font via CSS font stack.
              return cachedResponse;
            });

          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // Strategy: Cache-first for same-origin static assets.
  // Why: Our assets only change on deployment, not at runtime.
  // Serving from cache = instant load, zero network dependency.
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      // Why: If not in cache (shouldn't happen for known assets),
      // fetch from network and cache for next time.
      return fetch(request)
        .then((networkResponse) => {
          // Why: Only cache successful same-origin responses.
          if (networkResponse.ok && url.origin === self.location.origin) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Why: For navigation requests, serve the cached index.html
          // as fallback. SPA will handle routing from there.
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          // Why: For other resources, return a simple error response.
          return new Response('Offline', {
            status: 503,
            statusText: 'Service Unavailable',
          });
        });
    })
  );
});
