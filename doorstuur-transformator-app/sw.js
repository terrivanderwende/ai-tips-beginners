// Copyright (c) 13 december 2026 Terri Van der Wende
// Offline-hulp voor de Doorstuur Transformator app: bewaart alleen de eigen app-bestanden op het toestel.
var KAST = 'dta-v1';
var BESTANDEN = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(KAST).then(function (c) { return c.addAll(BESTANDEN); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf('dta-') === 0 && n !== KAST; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var v = e.request;
  if (v.method !== 'GET' || v.url.indexOf(self.location.origin) !== 0) { return; }
  e.respondWith(caches.match(v, { ignoreSearch: true }).then(function (r) {
    return r || fetch(v).then(function (n) {
      if (n && n.ok) { var kopie = n.clone(); caches.open(KAST).then(function (c) { c.put(v, kopie); }); }
      return n;
    });
  }).catch(function () { return caches.match('./index.html'); }));
});
