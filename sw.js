const CACHE_NAME = "mx-daily-77d7868c02";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./2026-12-27.html",
  "./archive.html",
  "./manifest.webmanifest",
  "./assets/styles.css?v=d1a837120b",
  "./assets/app.js?v=a7f0120b9e",
  "./assets/favicon.svg",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/img/mx20261227-nvidia-hq.jpg",
  "./assets/img/mx20261227-formal-proof.png",
  "./assets/img/mx20261227-books-library.jpg",
  "./assets/img/mx20261227-ponyai-car.jpg",
  "./assets/img/mx20261227-roman-galactic-center.jpg",
  "./assets/img/mx20261227-bismuth-crystal.jpg"
];
const ROOT_URL = new URL("./", self.location.href).href;
const ASSETS_PREFIX = new URL("./assets/", self.location.href).pathname;
const MANIFEST_PATH = new URL("./manifest.webmanifest", self.location.href).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        const requests = PRECACHE_URLS.map(
          (url) => new Request(new URL(url, self.location.href), { cache: "reload" }),
        );
        return cache.addAll(requests);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("mx-daily-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  if (sameOrigin && (url.pathname.startsWith(ASSETS_PREFIX) || url.pathname === MANIFEST_PATH)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (
    sameOrigin ||
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com"
  ) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});

function isCacheable(response) {
  return response && (response.status === 200 || response.type === "opaque");
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (isCacheable(response)) await cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    const fallback = await cache.match(ROOT_URL);
    if (fallback) return fallback;

    throw error;
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then(async (response) => {
      if (isCacheable(response)) await cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);

  if (cached) {
    event.waitUntil(refresh);
    return cached;
  }

  const response = await refresh;
  return response || Response.error();
}
