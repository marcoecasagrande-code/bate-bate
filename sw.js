// Rede primeiro (sempre a versão mais nova); sem internet, usa a cópia guardada.
const CACHE = "batebate-v2";
const BASE = ["./", "neon/", "parque/", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const mesmo = u.origin === location.origin;
  if (!mesmo && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)) return;
  e.respondWith(fetch(e.request, mesmo ? { cache: "no-cache" } : undefined)
    .then(r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("./"))));
});
