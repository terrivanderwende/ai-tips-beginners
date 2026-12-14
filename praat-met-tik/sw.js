// Service worker van Praat met tik: bewaart alleen de eigen bestanden van de app (zodat hij ook zonder internet opent).
// Er wordt nooit iets van een ander adres (zoals Wikipedia) bewaard.
const VERSIE = "praat-met-tik-v1";
const BESTANDEN = ["./", "index.html", "stijl.css", "manifest.webmanifest", "js/app.js", "js/tik.js", "js/geheugen.js", "js/leren.js", "js/brein.js", "js/wet.js",
  "data/wetboek_van_strafrecht.json", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
const eigen = () => new Set(BESTANDEN.map((b) => new URL(b, self.registration.scope).href));

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSIE);
    await c.addAll(BESTANDEN.map((b) => new Request(new URL(b, self.registration.scope).href, { cache: "reload", credentials: "omit" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("praat-met-tik-") && k !== VERSIE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return; // andere adressen: nooit aanraken, nooit bewaren
  u.search = ""; u.hash = "";
  if (!eigen().has(u.href)) return;              // alleen onze eigen lijst
  e.respondWith((async () => (await caches.match(u.href, { cacheName: VERSIE })) || fetch(r))());
});
