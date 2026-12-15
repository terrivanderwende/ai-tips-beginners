// Offline-opslag voor de Wendetaal Makkelijk Leren app.
// Copyright (c) 13 december 2026 Terri Van der Wende — Alle rechten voorbehouden.
var CACHE = "wendetaal-leren-v46";
var BESTANDEN = ["./", "./index.html", "./kalibratie.js", "./bezoekers.js", "./lucide.json", "./privacy.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BESTANDEN); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n.indexOf("wendetaal-leren-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
// Eerst internet: online altijd de nieuwste versie, stil bewaard. Zonder internet de bewaarde versie.
// De open pagina wordt nooit zelf herladen, dus er verspringt niets tijdens het lezen.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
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
