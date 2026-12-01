// TELECENTRIX Service Worker – Phase 13
// Cache strategy:
//   Static assets  → Cache-first (immutable)
//   Public pages   → Stale-while-revalidate
//   API / auth     → Network-only (NEVER cached)
//   Private routes → Network-only (NEVER cached)
//   Offline        → Serve /offline.html fallback

const CACHE_VERSION = "v1";
const STATIC_CACHE  = `tx-static-${CACHE_VERSION}`;
const PAGE_CACHE    = `tx-pages-${CACHE_VERSION}`;

// Assets safe to cache (public, non-sensitive)
const PRECACHE_ASSETS = [
  "/offline.html",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
];

// URL patterns that must NEVER be cached
const NEVER_CACHE_PATTERNS = [
  /\/api\//,           // All API routes
  /\/dashboard\//,     // All dashboard pages (authenticated)
  /\/login/,
  /\/register/,
  /\/reset-password/,
  /\/verify-email/,
  /\/accept-invite/,
  /\/portal\//,        // Client portal (authenticated)
  /\/_next\/data\//,   // Next.js data fetches (may contain session data)
];

// Public pages safe to cache with stale-while-revalidate
const PUBLIC_PAGE_PATTERNS = [
  /^\/home/,
  /^\/about/,
  /^\/services/,
  /^\/careers/,
  /^\/events/,
  /^\/contact/,
  /^\/partners/,
  /^\/solar/,
  /^\/talent/,
  /^\/8star-talent/,
  /^\/privacy/,
  /^\/terms/,
];

function isNeverCache(url) {
  const { pathname } = new URL(url);
  return NEVER_CACHE_PATTERNS.some((p) => p.test(pathname));
}

function isPublicPage(url) {
  const { pathname } = new URL(url);
  return PUBLIC_PAGE_PATTERNS.some((p) => p.test(pathname));
}

function isStaticAsset(url) {
  const { pathname } = new URL(url);
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".woff2") ||
    pathname.endsWith(".woff")
  );
}

// ─── Install ──────────────────────────────────────────────────────────────────

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

// ─── Activate ─────────────────────────────────────────────────────────────────

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ─── Fetch ────────────────────────────────────────────────────────────────────

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== "GET") return;

  // Skip non-http(s) requests (chrome-extension, etc.)
  if (!request.url.startsWith("http")) return;

  // NEVER cache sensitive routes — always go to network
  if (isNeverCache(request.url)) {
    event.respondWith(
      fetch(request).catch(() => new Response("Network error", { status: 503 }))
    );
    return;
  }

  // Static assets — cache-first
  if (isStaticAsset(request.url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Public pages — stale-while-revalidate
  if (isPublicPage(request.url)) {
    event.respondWith(
      caches.open(PAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request).then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        });
        return cached ?? networkFetch.catch(() => caches.match("/offline.html"));
      })
    );
    return;
  }

  // Everything else — network with offline fallback
  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      return cached ?? caches.match("/offline.html");
    })
  );
});

// ─── Push notifications ───────────────────────────────────────────────────────

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "TELECENTRIX", body: event.data.text() };
  }

  const { title = "TELECENTRIX", body = "", url = "/dashboard" } = payload;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-96.png",
      data: { url },
      vibrate: [100, 50, 100],
      requireInteraction: false,
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? "/dashboard";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});

// ─── Background sync (update check) ──────────────────────────────────────────

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
