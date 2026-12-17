// 스쿨인포 서비스 워커
// 앱 화면 파일은 "인터넷 먼저, 안 되면 저장본"으로 가져와서, 업데이트는 바로 반영되고 오프라인에서도 열려요.
// 글꼴 조각 파일은 처음 쓰일 때 저장돼요. 나이스 데이터는 앱 안에서 따로 저장하므로 여기서는 다루지 않아요.
const VERSION = 'sd-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './fonts/jua/jua.css', './fonts/pretendard/pretendard.css',
  ...['before', 'class', 'break', 'lunch', 'done', 'weekend'].map(m => `./mascot/${m}.webp`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
