/* HSK Prep Hub service worker: keeps the app usable offline.
   Online, it always fetches the newest files from the site, so a git push shows up on the next open.
   Offline, it serves the last saved copy. */
const VERSION = 'hsk-hub-v13';
const ASSETS = [
  './', './index.html', './app.js', './manifest.json',
  './data/words.json', './data/sent.json', './data/dlg.json', './data/pas.json', './data/gram.json', './data/surv.json', './data/ex.json',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first, saved copy when offline.
function networkFirst(req, key) {
  // cache:'no-cache' asks the server whether the file changed, so updates arrive right away.
  const target = req.mode === 'navigate' ? req.url : req;
  return fetch(target, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key || req, copy)); }
    return res;
  }).catch(() => caches.match(key || req, { ignoreSearch: true }));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, './index.html')); return; }

  // Google Fonts: saved copy at once, refreshed in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }

  if (url.origin === location.origin) {
    // Icons rarely change: saved copy first. Code and data: newest first.
    if (/\.png$/.test(url.pathname)) e.respondWith(caches.match(req).then(hit => hit || networkFirst(req)));
    else e.respondWith(networkFirst(req));
  }
});
