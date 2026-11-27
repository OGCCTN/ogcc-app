/* Service worker: makes the app installable and work offline.
   Everything is "network first", so when you publish changes people
   get them right away; the saved copy is only used when offline. */
const CACHE = "ogcc-v3";
const SHELL = [
  "./",
  "index.html",
  "app.html",
  "css/site.css",
  "js/site.js",
  "css/styles.css",
  "js/config.js",
  "js/intro.js",
  "js/app.js",
  "images/hero.jpg",
  "images/sky.jpg",
  "images/church-wide.jpg",
  "images/og-orange.png",
  "images/og-white.png",
  "manifest.webmanifest",
  "content/sermons.json",
  "content/events.json",
  "content/prayers.json",
  "icons/icon-192.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never interfere with audio/video streaming or third-party services.
  if (req.headers.has("range") || /\.(mp3|m4a|mp4|wav|ogg)$/i.test(url.pathname)) return;

  const sameOrigin = url.origin === self.location.origin;
  const isImage = req.destination === "image";
  const isFont = url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
  if (!sameOrigin && !isImage && !isFont) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.ok || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match(new URL(req.url).pathname.endsWith("app.html") ? "app.html" : "index.html") : Response.error()))
      )
  );
});
