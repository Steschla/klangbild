// Klangbild – Service Worker (Daniel, 09.12.2026, nach AURAs Vorlage)
// Damit lässt sich Klangbild als App installieren und startet auch ohne WLAN.
// Erst Netz, bei Fehler der Speicher. Fremde Adressen (Google Fonts) werden nicht angefasst.
// WICHTIG: Bei jeder neuen Fassung die Nummer in CACHE hochzählen.
var CACHE = "klangbild-v3";
var FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png",
             "./icon-maskable-192.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) { return; }
  e.respondWith(fetch(e.request).then(function (r) {
    // frische Fassung gleich in den Speicher legen
    if (r && r.ok) { var kopie = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, kopie); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true });
  }));
});
