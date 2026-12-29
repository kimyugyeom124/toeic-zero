const APP_VERSION = 'v6';
const CACHE_NAME = 'toeic-zero-cache-' + APP_VERSION;
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=6',
  './js/data-vocab.js?v=6',
  './js/data-cheat.js?v=6',
  './js/data-grammar.js?v=6',
  './js/data-rc.js?v=6',
  './js/data-lc.js?v=6',
  './js/storage.js?v=6',
  './js/ai-tutor.js?v=6',
  './js/app.js?v=6',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: 'no-cache' })
            .then((res) => {
              if (res && res.ok) return cache.put(url, res);
            })
            .catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
     .then(() =>
       self.clients.matchAll({ type: 'window' }).then((clients) => {
         clients.forEach((client) => {
           try { client.postMessage({ type: 'SW_UPDATED', version: APP_VERSION }); } catch (_) {}
         });
       })
     )
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'FORCE_CLEAR_CACHE') {
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 외부 API 호출(Gemini, OpenAI, Firebase)은 캐시하지 않음
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('openai.com') ||
    url.hostname.includes('firestore') ||
    url.hostname.includes('firebase')
  ) {
    return;
  }

  // 같은 출처(로컬 정적 리소스)만 처리
  if (url.origin !== self.location.origin) return;

  // 페이지 이동(navigate) 요청: 원본 요청 그대로 fetch(req) 수행
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('./', clone.clone());
              cache.put('./index.html', clone);
            });
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html').then((c) => c || caches.match('./'))
        )
    );
    return;
  }

  // JS/CSS/JSON/아이콘: 문자열 URL로 no-cache 요청 -> 오프라인 시 캐시 반환
  const isIcon = url.pathname.includes('/icons/');
  event.respondWith(
    fetch(req.url, { cache: isIcon ? 'default' : 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
      )
  );
});
