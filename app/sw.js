const CACHE = "yang-cheng-diary-v9";
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./tailwind.css",
  "./app-config.js",
  "./api.js",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/brand-mark.svg",
  "./assets/app-icon.png",
  "./assets/bell.svg",
  "./assets/calendar.svg",
  "./assets/chevron.svg",
  "./assets/drop.svg",
  "./assets/heart.svg",
  "./assets/nav-add.svg",
  "./assets/nav-home.svg",
  "./assets/nav-plan.svg",
  "./assets/nav-time.svg",
  "./assets/nav-us.svg",
  "./assets/poke.svg",
  "./assets/question.svg",
  "./assets/search.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || Response.error()))
  );
});
