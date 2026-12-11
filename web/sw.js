// Service worker for the regional sites: cache data, scripts, styles and images so repeat
// visits and offline use stay fast. Data is stale-while-revalidate: the page gets the cached
// copy immediately and the next visit gets the refreshed one.
const VERSION = "twifa-v1";
const CACHE = VERSION;
const ASSET = /(?:\/|^)(?:data|js|css)\//;
const IMAGE = /\.(?:png|jpe?g|svg|webp|gif)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith("twifa-") && key !== CACHE).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!ASSET.test(url.pathname) && !IMAGE.test(url.pathname)) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      const network = fetch(request)
        .then(async (response) => {
          if (response.ok) await cache.put(request, response.clone());
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const fresh = await network;
      return fresh || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
    })(),
  );
});
