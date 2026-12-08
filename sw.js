
const CACHE_NAME = 'abastecimento-pwa-shell-v2';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest'
];

// INSTALAÇÃO
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL))
  );

  self.skipWaiting();
});

// ATIVAÇÃO E LIMPEZA DO CACHE ANTIGO
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// CARREGAMENTO DOS ARQUIVOS
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  if (
    url.origin === self.location.origin &&
    event.request.method === 'GET'
  ) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, copy);
            });
          }

          return response;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
