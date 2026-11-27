/**
 * Service Worker for Jewaco Electronics PWA
 * v3 — network-first for app shell/JS/CSS, cache-first for images/fonts only.
 * Bump CACHE_VERSION whenever you deploy to force clients to update.
 */

const CACHE_VERSION = 'jewaco-v3';
const IMAGE_CACHE   = 'jewaco-images-v3';

// Minimal precache — only the offline fallback page
const PRECACHE_URLS = ['/'];

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())   // activate immediately
  );
});

// ── Activate — delete ALL old caches ─────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => n !== CACHE_VERSION && n !== IMAGE_CACHE)
          .map((n) => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch ─────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. API calls — always network, never cache
  if (url.pathname.startsWith('/api/')) return;

  // 2. Images & fonts — cache-first (they rarely change; use URL as key)
  const isAsset = /\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|otf)(\?.*)?$/.test(url.pathname);
  if (isAsset) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) cache.put(event.request, response.clone());
        return response;
      })
    );
    return;
  }

  // 3. Everything else (HTML, JS, CSS) — network-first so updates land immediately
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cache a fresh copy for offline fallback
        if (response.ok) {
          caches.open(CACHE_VERSION).then((cache) =>
            cache.put(event.request, response.clone())
          );
        }
        return response;
      })
      .catch(() =>
        // Offline fallback: serve cached version if available
        caches.match(event.request).then((cached) => cached || caches.match('/'))
      )
  );
});

// ── Push notifications ────────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New update from Jewaco Electronics',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [200, 100, 200],
  };
  event.waitUntil(
    self.registration.showNotification('Jewaco Electronics', options)
  );
});
