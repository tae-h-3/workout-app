// 한 번 연 뒤에는 인터넷이 없어도 열리게 한다. 운동 기록은 여기에 저장하지 않는다.
const CACHE = 'workout-app-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(self.registration.scope, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('workout-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request: r } = e;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const put = (res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(r, copy))); } return res; };
  // 화면은 새 버전을 먼저 찾고, 이름에 해시가 붙은 파일은 저장해 둔 것을 먼저 쓴다
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(put).catch(async () => (await caches.match(r)) ?? caches.match(self.registration.scope)));
  else if (r.url.includes('/_next/static/')) e.respondWith(caches.match(r).then((hit) => hit ?? fetch(r).then(put)));
  else e.respondWith(fetch(r).then(put).catch(() => caches.match(r)));
});
