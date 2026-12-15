// Offline-opslag voor de AI-tips. Copyright (c) 13 december 2026 Terri Van der Wende. Alle rechten voorbehouden.
const CACHE = "ai-tips-v26";
const BESTANDEN = [
  "./",
  "./index.html",
  "./stijl.css",
  "./app.js",
  "./tekstcontrole.js",
  "./studio.css",
  "./studio.js",
  "./opbouw.css",
  "./opbouw.js",
  "./oercode/",
  "./oercode/index.html",
  "./oercode/stijl.css",
  "./oercode/vertaler.js",
  "./oercode/lessen.js",
  "./manifest.webmanifest",
  "./iconen/icoon-32.png",
  "./iconen/icoon-180.png",
  "./iconen/icoon-192.png",
  "./iconen/icoon-512.png",
  "./iconen/icoon-maskable-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BESTANDEN); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n.indexOf("ai-tips-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // bronlinks gaan gewoon naar internet
  // Eerst internet: online altijd de nieuwste versie, en die wordt bewaard. Zonder internet de bewaarde versie.
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(function (res) {
      if (res && res.ok) {
        var kopie = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, kopie); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (e.request.mode === "navigate") return caches.match("./index.html");
        return new Response("", { status: 504 });
      });
    })
  );
});
