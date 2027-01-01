// Keeps a copy of the game so it also plays offline. Online, the newest version always wins.
const CACHE = 'emberdeep', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; });
  const kept = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // a slow connection should not hold the game up: after 3 seconds use the kept copy
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(kept).then(r => r || fresh);
  e.respondWith(Promise.race([fresh, slow]).catch(() => kept().then(r => r || Response.error())));
});
