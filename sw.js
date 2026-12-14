const C = 'study-shelf-v32';
const PREFIX = 'study-shelf-';
const A = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'extras.js',
  'tools.js',
  'pdftools.js',
  'editpdf.js',
  'moretools.js',
  'qr.js',
  'home.js',
  'manifest.json',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(C);
      // Install only when the complete app shell is available offline.
      await cache.addAll(A);
      await self.skipWaiting();
    } catch (error) {
      // Do not leave a partial cache that could be mistaken for a valid release.
      await caches.delete(C);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(PREFIX) && key !== C)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const scope = new URL(self.registration.scope);
  const url = new URL(request.url);
  // Cache only this app's own origin and path; CacheStorage is shared by the
  // whole origin, so unrelated apps must never be read, overwritten or deleted.
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') {
        const cache = await caches.open(C);
        event.waitUntil(cache.put(request, response.clone()));
      }
      return response;
    } catch (error) {
      const cache = await caches.open(C);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;

      if (request.mode === 'navigate') {
        const shell = await cache.match(new URL('index.html', scope).href);
        if (shell) return shell;
      }
      return Response.error();
    }
  })());
});
