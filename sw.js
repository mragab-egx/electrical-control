const CACHE_VERSION = 'ec-sim-shell-v8.0.1';
const DATA_CACHE = 'ec-sim-data-v8.0.1';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css?v=8.0.1',
  './js/app.js',
  './js/dataLoader.js',
  './js/mnaSolver.js',
  './js/soundEngine.js',
  './js/symbols.js',
  './js/realPartsSvg.js',
  './js/wireRouter.js',
  './js/wiringGuard.js',
  './js/assistantUI.js',
  './js/circuitEngine.js',
  './js/ladderEngine.js',
  './js/oscilloscopeUI.js',
  './js/cabinet3dUI.js',
  './js/systemsSimUI.js',
  './js/proFeaturesUI.js',
  './js/workbenchUI.js',
  './js/logicBoardUI.js',
  './js/libraryUI.js',
  './js/i18n.js',
  './js/equipmentData.js',
  './js/equipmentAnatomy.js',
  './js/equipmentControl.js',
  './js/equipmentMotion.js',
  './js/equipmentPower.js',
  './js/equipmentAuto.js',
  './js/equipmentUI.js',
  './js/faultsData.js',
  './js/faultsDataA.js',
  './js/faultsDataB.js',
  './js/faultsDataC.js',
  './js/faultsUI.js',
  './js/logUI.js',
  './js/manualsUI.js',
  './js/learnUI.js',
  './js/toolsUI.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

function isDynamicDataRequest(url) {
  return (
    url.pathname.endsWith('config.json') ||
    url.pathname.includes('/data/') ||
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('googleusercontent.com') ||
    url.hostname.includes('script.google.com')
  );
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  if (isDynamicDataRequest(url)) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(DATA_CACHE).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && response.ok) {
              const clone = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
