const cacheName = "jcac-visitor-v1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.add("/offline.html"))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.mode !== "navigate" ||
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    /^\/(admin|api|_next)(\/|$)/.test(url.pathname)
  )
    return;
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.open(cacheName).then((cache) => cache.match("/offline.html")),
    ),
  );
});
