
const CACHE_NAME = 'autoverse-cache-v1';
const FILES = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/questions.json',
  '/logo.svg',
  '/manifest.json'
];

self.addEventListener('install', evt=>{
  evt.waitUntil(
    caches.open(CACHE_NAME).then(cache=>cache.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', evt=>{
  evt.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', evt=>{
  evt.respondWith(
    caches.match(evt.request).then(resp=>{
      return resp || fetch(evt.request);
    })
  );
});
