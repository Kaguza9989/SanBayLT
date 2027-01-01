const VERSION = "terrawing-local";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(["/offline.html", "/192.png"]))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => (k.startsWith("aerolink-") || k.startsWith("terrawing-")) && k !== VERSION)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request,
    u = new URL(r.url);
  if (
    u.origin !== location.origin ||
    r.method !== "GET" ||
    u.pathname.startsWith("/api/")
  )
    return;
  if (r.mode === "navigate")
    event.respondWith(fetch(r).catch(async () => (await caches.open(VERSION)).match("/offline.html")));
  else if (u.pathname === "/192.png" || u.pathname.startsWith("/_next/static/"))
    event.respondWith(
      caches.open(VERSION).then((cache) => cache.match(r)).then(
        (v) =>
          v ||
          fetch(r).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches
                .open(VERSION)
                .then((c) => c.put(r, copy))
                .catch(() => {});
            }
            return response;
          }),
      ),
    );
});
