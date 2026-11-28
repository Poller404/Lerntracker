/* Studienplaner: App offline verfügbar machen.
   Gecacht werden nur die App-Dateien und fest versionierte Bibliotheken (Supabase, pdf.js, pdf-lib).
   Antworten von Supabase (Daten, Login, PDFs) werden nie gecacht; die Daten liegen in IndexedDB. */
var CACHE = 'studienplaner-v1';
var ASSETS = ['./', './index.html', './manifest.json', './icons/icon.svg', './icons/icon-192.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];
var HOSTS = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('studienplaner-') === 0; /* nur eigene Caches: unter tools.timoschmid.ch teilen sich alle Apps eine Adresse */ }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
/* Netz zuerst (immer der neueste Stand), nach 6 Sekunden oder ohne Netz der zwischengespeicherte Stand. */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url; try { url = new URL(req.url); } catch (x) { return; }
  var same = url.origin === self.location.origin;
  if (!same && HOSTS.indexOf(url.hostname) < 0) return;
  if (same && url.search) return;
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var fromCache = function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) {
        return r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined);
      });
    };
    var timer = setTimeout(function () {
      fromCache().then(function (r) { if (r && !done) { done = true; resolve(r); } });
    }, 6000);
    fetch(req, same ? { cache: 'no-store' } : undefined).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      clearTimeout(timer); if (!done) { done = true; resolve(res); }
    }).catch(function () {
      clearTimeout(timer);
      fromCache().then(function (r) { if (!done) { done = true; resolve(r || Response.error()); } });
    });
  }));
});
