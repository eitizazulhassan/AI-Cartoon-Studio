// Cartoon Studio 1.4.0 - static app shell cache; remote AI/PDF still needs internet.
const CACHE = 'cartoon-studio-shell-v1.5.0';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))), self.clients.claim()]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(resp => { if (resp.ok) { const copy=resp.clone(); caches.open(CACHE).then(c=>c.put('./index.html',copy)); } return resp; }).catch(()=>caches.match('./index.html')));
  } else {
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
  }
});
