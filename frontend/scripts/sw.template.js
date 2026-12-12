/* VOZ PRESENTE · Service Worker (generado por scripts/build-sw.mjs — no editar dist/sw.js a mano).
 *
 * Estrategia: precaché de recursos ESTÁTICOS de la aplicación; cache-first para el mismo origen.
 * Privacidad: no se guarda en caché nada dinámico, ninguna respuesta de la API, ni mensajes personales.
 * Las solicitudes a otros orígenes (p. ej. API de simplificación) no pasan por el caché.
 */
const VERSION = "__VERSION__";
const CACHE = "voz-presente-" + VERSION;
const PRECACHE = __PRECACHE__;

self.addEventListener("install", (event) => {
  // No se llama a skipWaiting(): la actualización es controlada por la persona (mensaje SKIP_WAITING).
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("voz-presente-") && k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(caches.match("/index.html", { ignoreVary: true }).then((cached) => cached || fetch(request)));
    return;
  }
  event.respondWith(caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request)));
});
