// Astro inserisce versione e risorseOffline durante la build.
const prefissoCache = 'mythos-offline-';
const nomeCache = prefissoCache + versione;
const percorsiOffline = new Set(risorseOffline);

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(nomeCache);
    await cache.addAll(risorseOffline.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    // Una scheda aperta può avere ancora bisogno delle immagini della build precedente.
    const precedenti = (await caches.keys()).filter((nome) => nome.startsWith(prefissoCache) && nome !== nomeCache);
    await Promise.all(precedenti.slice(0, -1).map((nome) => caches.delete(nome)));
    await self.clients.claim();
  })());
});

async function apriPagina(request) {
  try {
    const risposta = await fetch(request, { cache: 'no-cache', signal: AbortSignal.timeout(3500) });
    if (risposta.status < 500) return risposta;
  } catch {
    // In assenza di rete, l’HTML e le sue risorse provengono dalla stessa build salvata.
  }
  return await caches.match('/', { cacheName: nomeCache }) ?? Response.error();
}

async function apriRisorsa(request, percorso, versionata) {
  const risposta = await caches.match(percorso, { cacheName: nomeCache });
  if (risposta) return risposta;
  if (versionata) {
    const precedente = (await caches.keys()).find((nome) => nome.startsWith(prefissoCache) && nome !== nomeCache);
    const salvata = precedente && await caches.match(percorso, { cacheName: precedente });
    if (salvata) return salvata;
  }
  return fetch(request);
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const paginaIniziale = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  if (paginaIniziale) {
    evento.respondWith(apriPagina(request));
    return;
  }
  const percorso = url.pathname;
  const versionata = /^\/_astro\/[^/]+\.(?:css|js|webp)$/.test(percorso);
  if (percorsiOffline.has(percorso) || versionata) evento.respondWith(apriRisorsa(request, percorso, versionata));
});
