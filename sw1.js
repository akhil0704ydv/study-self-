const C = 'study-shelf-v16';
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

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c =>
      Promise.allSettled(A.map(u => c.add(u)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(k =>
      Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url;
  const cacheable =
    e.request.mode === 'navigate' ||
    u.startsWith(self.location.origin) ||
    u.includes('cdnjs.cloudflare.com') ||
    u.includes('fonts.googleapis.com') ||
    u.includes('fonts.gstatic.com');

  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok && cacheable) {
          const copy = r.clone();
          caches.open(C).then(c => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
