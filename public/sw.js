/* Pilah service worker: makes the app shell work fully offline.
 *
 * What it does
 *  - install: downloads every app page plus the JS/CSS each page references, so any screen opens
 *    offline even if it was never visited.
 *  - pages: network first (short timeout) so online users get the latest build, cache when offline.
 *  - hashed assets (/_next/static): cache first, they never change.
 *  - icons and fonts: stale while revalidate.
 *  - /api and Firebase/Google traffic are never touched. Data offline comes from Firestore's own
 *    IndexedDB cache, and queued writes sync by themselves when the connection returns.
 *
 * The cache version is the build id in the registration URL (/sw.js?v=...), so every deploy
 * installs fresh and removes the old caches.
 */

const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const SHELL = `pilah-shell-${VERSION}`;
const RUNTIME = `pilah-runtime-${VERSION}`;

const PAGES = ["/", "/login", "/onboarding", "/dashboard", "/history", "/profile", "/offline.html"];
const ICONS = ["/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"];
// File names can contain parentheses (route groups such as chunks/app/(app)/layout-xxx.js),
// so only quotes, whitespace and angle brackets end a match.
const ASSET_RE = /\/_next\/static\/[^"'\\\s<>]+/g;
const NAVIGATION_TIMEOUT = 3500;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      const assets = new Set();

      await Promise.all(
        PAGES.map(async (url) => {
          try {
            const res = await fetch(url, { cache: "reload" });
            if (!res.ok) return;
            await cache.put(url, res.clone());
            if ((res.headers.get("content-type") || "").includes("text/html")) {
              const html = await res.text();
              for (const match of html.matchAll(ASSET_RE)) assets.add(match[0]);
            }
          } catch {
            /* one page failing must not block the install */
          }
        })
      );

      await Promise.all(
        [...assets, ...ICONS].map(async (url) => {
          try {
            await cache.add(url);
          } catch {
            /* ignore */
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL, RUNTIME]);
      for (const name of await caches.keys()) {
        if (name.startsWith("pilah-") && !keep.has(name)) await caches.delete(name);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/")) return;
    if (url.pathname.startsWith("/_next/static/")) return event.respondWith(cacheFirst(req));
    if (req.mode === "navigate") return event.respondWith(navigate(req, url));
    if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.json" || /\.(png|jpe?g|svg|webp|ico|woff2?)$/.test(url.pathname)) {
      return event.respondWith(staleWhileRevalidate(req));
    }
    return; // RSC prefetches and the rest: the browser handles them (Next falls back to a full page load offline)
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(req));
  }
});

async function cacheFirst(req) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function navigate(req, url) {
  const cache = await caches.open(SHELL);
  // pages are keyed by path only, so /dashboard?catat=1 and /dashboard share one entry
  const key = url.pathname;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NAVIGATION_TIMEOUT);
  try {
    const res = await fetch(req, { signal: controller.signal });
    if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) cache.put(key, res.clone());
    return res;
  } catch {
    return (
      (await cache.match(key)) ||
      (await cache.match("/")) ||
      (await cache.match("/offline.html")) ||
      Response.error()
    );
  } finally {
    clearTimeout(timer);
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(req);
  const refresh = fetch(req)
    .then((res) => {
      if (res.ok || res.type === "opaque") cache.put(req, res.clone());
      return res;
    })
    .catch(() => undefined);
  return hit || (await refresh) || Response.error();
}
