// Service worker بسيط: يخزّن هيكل التطبيق مسبقاً، ثم يتبع
// "الشبكة أولاً" للصفحة و"المخزن أولاً" للملفات الثابتة والصوتيات المحمّلة.
const CACHE = 'ulum-v5';
const AUDIO_CACHE = 'ulum-audio-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './header-logo.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== AUDIO_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('./index.html')));
    return;
  }
  const url = new URL(request.url);
  // ملفات الصوت: تُقدَّم من مخزن الصوت المحلي أولاً إن نُزّلت، وإلا من الشبكة
  if (url.pathname.includes('/audio/') && url.pathname.endsWith('.mp3')) {
    e.respondWith(
      caches.open(AUDIO_CACHE).then(c => c.match(request)).then(hit => hit || fetch(request))
    );
    return;
  }
  const save = res => {
    if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(request, copy));
    }
    return res;
  };
  // ملفات /assets/ تحمل بصمة في اسمها فلا تتغير: المخزن أولاً.
  // أما البيانات والملفات بلا بصمة: تُعرض من المخزن فوراً وتُحدَّث في الخلفية
  if (url.pathname.includes('/assets/')) {
    e.respondWith(caches.match(request).then(hit => hit || fetch(request).then(save)));
    return;
  }
  e.respondWith(caches.match(request).then(hit => {
    const fresh = fetch(request).then(save);
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(err => console.warn('Background refresh failed:', request.url, err)));
    return hit;
  }));
});
