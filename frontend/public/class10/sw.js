// Bina internet ke bhi khule hue adhyay chalein. Pehle network, na mile to phone me save copy.
const CACHE = "bt-class10-v1";
const SHELL = ["index.html", "app.css", "app.js", "data/index.json"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope)
  )
    return;
  const key = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok && !r.redirected) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
        }
        return r;
      })
      .catch(() => caches.match(key).then((r) => r || Response.error())),
  );
});
