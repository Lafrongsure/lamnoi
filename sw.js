// เปลี่ยนเลข SHELL ทุกครั้งที่แก้โค้ด แอปในเครื่องเพื่อนจะอัปเดตเองเมื่อมีเน็ต
const SHELL = 'ln-shell-26', DATA = 'ln-data-2';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'nlp.js', 'thairead.js', 'pattern.js', 'typo.js', 'strokes.js', 'words.js', 'levels.js', 'talk.js', 'mine.js', 'install.js', 'manifest.webmanifest', 'data/phrases.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ln-') && x !== SHELL && x !== DATA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SHELL).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
