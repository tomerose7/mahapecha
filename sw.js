const CACHE = 'mahapecha-v6';
const FILES = ['./', './index.html', './jszip.min.js', './mediabunny.min.mjs', './manifest.json', './icon-192.png', './icon-512.png', './icon-180.png', './logo-white.png', './logo-regular.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      const fd = await e.request.formData();
      const files = fd.getAll('images').filter(f => f && f.size);
      const c = await caches.open('mahapecha-share');
      for (const k of await c.keys()) await c.delete(k);
      await Promise.all(files.map((f, i) => c.put('./shared/' + i, new Response(f, { headers: { 'Content-Type': f.type || 'image/jpeg', 'X-Name': encodeURIComponent(f.name || ('image' + i + '.jpg')) } }))));
      return Response.redirect('./?shared=' + files.length, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
