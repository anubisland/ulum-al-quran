// Service worker بسيط: يخزّن هيكل التطبيق مسبقاً، ثم يتبع
// "الشبكة أولاً" للصفحة و"المخزن أولاً" للملفات الثابتة.
const CACHE = 'ulum-v3';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './header-logo.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(request).then(hit => hit || fetch(request).then(res => {
    if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(request, copy));
    }
    return res;
  })));
});
