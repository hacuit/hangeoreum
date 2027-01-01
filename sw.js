// 오프라인에서도 열리게 한다. 새 버전이 바로 보이도록 먼저 인터넷에서 받고, 안 되면 저장해 둔 것을 쓴다.
const NAME = 'hangeoreum-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !/^https?:/.test(q.url) || /api\.(anthropic|openai)\.com|generativelanguage/.test(q.url)) return;
  e.respondWith(fetch(q).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(NAME).then(x => x.put(q, c)); } return r; }).catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || Response.error())));
});
