/* HIRAYA v6 — Offline PWA Service Worker */
const CACHE_NAME = 'hiraya-v6-cache-1';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./dist/styles.css",
  "./dist/bedroom-ui.css",
  "./dist/mobile-viewport.js",
  "./dist/studio-splash.js",
  "./dist/audio.js",
  "./dist/dusk-data.js",
  "./dist/navigation.js",
  "./dist/dusk-navigation.js",
  "./dist/dusk.js",
  "./dist/hd2d.js",
  "./dist/renderer.js",
  "./dist/game.js",
  "./dist/assets/bedroom/room-painting.jpg",
  "./dist/assets/dusk/dapithapon-map.jpg",
  "./dist/assets/shop/tindang-luz-interior.jpg",
  "./dist/assets/balete/balete-map.jpg",
  "./dist/assets/diwata_station/station-map.jpg",
  "./dist/assets/title/title-mural.jpg",
  "./dist/assets/animation/lakan-sheet.png",
  "./dist/assets/animation/tala-sheet.png",
  "./dist/assets/animation/lakan-portrait.png",
  "./dist/assets/animation/tala-portrait.png",
  "./dist/assets/animation/aling-luz-sheet.png",
  "./dist/assets/animation/aling-luz-portrait.png",
  "./dist/assets/animation/mang-kardo-sheet.png",
  "./dist/assets/animation/mang-kardo-portrait.png",
  "./dist/assets/animation/bantay-sheet.png",
  "./dist/assets/animation/bantay-portrait.png",
  "./dist/assets/animation/diwata-portrait.png",
  "./dist/assets/animation/alipato-sheet.png",
  "./dist/assets/bedroom/occluders/bottom-wall.png",
  "./dist/assets/bedroom/occluders/tv-boxes.png",
  "./dist/assets/bedroom/occluders/shelf-baskets.png",
  "./dist/assets/dusk/occluders/street-foreground.png",
  "./dist/assets/dusk/occluders/tindang-luz-awning.png",
  "./dist/assets/shop/occluders/shop-counter.png",
  "./dist/assets/shop/occluders/shop-bottom-wall.png",
  "./dist/assets/balete/occluders/balete-canopy.png",
  "./dist/assets/balete/occluders/foreground-fence.png",
  "./dist/assets/balete/occluders/bridge-railing.png",
  "./dist/assets/diwata_station/occluders/lantern-gantry.png",
  "./dist/assets/diwata_station/occluders/lower-water-fg.png"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request)));
});
