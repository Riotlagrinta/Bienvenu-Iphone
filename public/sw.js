// ═══════════════════════════════════════════════════════════════════════════
// Bienvenu iPhone — Service Worker v2
// Stratégie : Network-first pour HTML/CSS/JS, Cache-first pour images/assets
// ═══════════════════════════════════════════════════════════════════════════

const CACHE_NAME = "bienvenu-iphone-v2";

// ─── Installation : NE PAS pré-cacher les pages HTML ─────────────────────────
// Les pages Next.js ont des hashes CSS/JS qui changent à chaque build.
// Pré-cacher "/products" causait des 404 sur les fichiers CSS après un redéploiement.
self.addEventListener("install", () => {
  self.skipWaiting();
});

// ─── Activation : Supprimer TOUS les anciens caches ──────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// ─── Fetch : Stratégie adaptée par type de ressource ─────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Ignorer les requêtes non-GET
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // ── Navigation (pages HTML) → Toujours réseau en priorité ──
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Ne pas cacher les pages HTML pour éviter les hash CSS périmés
          return response;
        })
        .catch(() => {
          // Hors-ligne : tenter de servir depuis le cache
          return caches.match(request).then((cached) => cached || caches.match("/"));
        })
    );
    return;
  }

  // ── CSS / JS Next.js (_next/static) → Toujours réseau en priorité ──
  // Ces fichiers ont des hashes uniques, le réseau doit primer
  if (url.pathname.startsWith("/_next/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const cloned = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // ── Images et assets statiques → Cache-first (performant) ──
  if (
    url.pathname.startsWith("/products/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".jpg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".svg") ||
    url.pathname === "/manifest.json" ||
    url.pathname === "/app-icon.png"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;

        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const cloned = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        });
      })
    );
    return;
  }

  // ── API et autres requêtes → Réseau uniquement, pas de cache ──
  // Les routes /api/* ne doivent jamais être cachées
});
