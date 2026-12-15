// Astro inserisce versione e risorseOffline durante la build.
const prefissoCache = 'mythos-offline-';
const nomeCache = prefissoCache + versione;
const percorsiOffline = new Set(risorseOffline);

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(nomeCache);
    await cache.addAll(risorseOffline.map((url) => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith(prefissoCache) && nome !== nomeCache) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const paginaIniziale = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  const percorso = paginaIniziale ? '/' : url.pathname;
  if (!percorsiOffline.has(percorso)) return;

  evento.respondWith(
    caches.match(percorso, { cacheName: nomeCache }).then((risposta) => risposta ?? fetch(request))
  );
});
