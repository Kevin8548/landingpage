const CACHE_PREFIX = "utt-pwa-";
const CACHE_NAME = `${CACHE_PREFIX}v2`;
const APP_ROOT = "/landingpage/";
const OFFLINE_URL = `${APP_ROOT}offline.html`;
const APP_ENTRY = `${APP_ROOT}index.html`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll([APP_ROOT, OFFLINE_URL]))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Todas las operaciones y respuestas de APIs externas (incluido Supabase)
  // quedan fuera de caché para proteger datos y evitar estados obsoletos.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cachedPage = await caches.match(request);
      if (cachedPage) return cachedPage;
      const cachedEntry = await caches.match(APP_ENTRY) || await caches.match(APP_ROOT);
      return cachedEntry || caches.match(OFFLINE_URL);
    }));
    return;
  }

  if (!url.pathname.startsWith(APP_ROOT)) return;
  const isStaticAsset = /\.(?:css|js|mjs|png|jpe?g|avif|svg|webp|woff2?|ttf|ico)$/i.test(url.pathname);
  if (!isStaticAsset) return;

  event.respondWith(caches.match(request).then((cached) => {
    const networkRequest = fetch(request).then((response) => {
      const contentLength = Number(response.headers.get("content-length") || 0);
      if (response.ok && response.type === "basic" && (!contentLength || contentLength <= 3 * 1024 * 1024)) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(async (cache) => {
          await cache.put(request, copy);
          const keys = await cache.keys();
          if (keys.length > 150) await cache.delete(keys[0]);
        });
      }
      return response;
    });
    return cached || networkRequest;
  }));
});
