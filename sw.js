/* Galileo's Agentes Aduanales · Service Worker · GA-WEB v1.1.0 */
const VERSION = "galileos-v1.1.1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png", "./icons/shortcut.png"];
const PHOTO_CACHE = "galileos-fotos-v1";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== PHOTO_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Páginas: red primero, copia local si no hay conexión
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put("./index.html", cp)); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  // Datos publicados por la agencia: siempre lo más reciente, con respaldo
  if (url.origin === location.origin && /datos-galileos\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(url.pathname, cp)); return r; }).catch(() => caches.match(url.pathname)));
    return;
  }
  // Fotografías de los bancos de imágenes: caché primero
  if (/images\.(pexels|unsplash)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(PHOTO_CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { c.put(req, r.clone()); return r; }).catch(() => hit))));
    return;
  }
  if (url.origin === location.origin) e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
