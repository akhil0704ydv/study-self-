const C='study-shelf-v9';
const A=['./','index.html','style.css','app.js','extras.js','tools.js','pdftools.js','editpdf.js','moretools.js','qr.js','home.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();if(r.ok&&(r.type==='basic'||e.request.url.includes('cdnjs.cloudflare.com')))caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
