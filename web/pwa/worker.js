/* global REVISION, ASSETS */
// The build prepends the version and [relative URL, integrity] pairs.
const scope = self.registration.scope;
const prefix = 'medical-emc-atlas:' + scope + ':';
const cacheName = prefix + REVISION;
const assets = new Map(ASSETS.map(([path, integrity]) => [new URL(path, scope).href, integrity]));
const index = new URL('index.html', scope).href;

function precache(cache, urls) {
  // addAll commits the batch atomically. Reject a mixed release (including
  // an HTML fallback served with status 200 instead of a missing script).
  return cache.addAll(urls.map(url => new Request(url, {
    // Vite content-hashed assets were just fetched by the current document.
    cache: url.startsWith(scope + 'assets/') ? 'default' : 'reload',
    redirect: 'error', integrity: assets.get(url),
  })));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await precache(cache, [...assets.keys()]);
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'apply-update') event.waitUntil(self.skipWaiting());
  if (event.data === 'check-cache' && event.ports[0]) {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(cacheName);
        const present = new Set((await cache.keys()).map(request => request.url));
        const missing = [...assets.keys()].filter(url => !present.has(url));
        if (missing.length) await precache(cache, missing);
        event.ports[0].postMessage(true);
      } catch {
        event.ports[0].postMessage(false);
      }
    })());
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only the app's own entry URLs are navigations. ?lang=... stays intact
  // in the address bar while both languages share the same cached document.
  url.search = '';
  url.hash = '';
  const key = url.href === index ? scope : url.href;
  if (!assets.has(key)) return;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName, ignoreVary: true }).catch(() => undefined);
    return cached ?? fetch(request);
  })());
});
