/* LW Sport — basit offline cache */
const CACHE = 'lw-sport-v2-1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './Gemini_Generated_Image_7a7d4ab53f72e6c2.jpeg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        // CDN (Tailwind, Google Fonts) ve başarılı yanıtları cache'e yazma (opsiyonel)
        if (res && res.ok && (req.url.includes(self.location.origin) || req.url.includes('cdn.tailwindcss.com') || req.url.includes('fonts.googleapis.com') || req.url.includes('fonts.gstatic.com'))) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);

      // Offline öncelik: cache varsa hemen ver, arka planda güncelle
      return cached || network;
    })
  );
});
