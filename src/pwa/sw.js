// Modèle du service worker : le build remplace les deux valeurs ci-dessous (voir pwaPlugin).
const CACHE = '__CACHE__';
const PRECACHE = __PRECACHE__;

// La nouvelle version s'installe à côté de l'ancienne et attend que l'utilisateur recharge :
// une page ouverte ne doit pas mélanger les fichiers de deux versions.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('mes-finances-') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Seule l'app est servie depuis l'appareil ; Firebase (données, connexion) passe toujours par le réseau.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/__/')) {
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(caches.match('/index.html').then((cached) => cached ?? fetch(request)));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)));
});
