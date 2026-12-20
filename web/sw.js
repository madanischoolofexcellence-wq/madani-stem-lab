/* Madani STEM Lab — offline support.
   Every page, 3D engine, font and picture is saved on the device the first time the app opens,
   so lessons keep working without internet. Films play online only (they are large). */
const VERSION = 'stem-54aa1dc524';
const FILES = [
"./",
"apps/code.html",
"apps/coders.html",
"apps/cosmos.html",
"apps/force.html",
"apps/geo.html",
"apps/life.html",
"apps/makers.html",
"apps/sky.html",
"apps/stars.html",
"assets/code-CNt_dHJm.js",
"assets/cont-DCG1sBCC.webp",
"assets/cosmos-CbMDE3JV.js",
"assets/earth-CxMGss-J.webp",
"assets/earth-RI48MBPA.js",
"assets/engine-B9RZLKpY.js",
"assets/force-PxgcPM9Q.js",
"assets/geo-BKg7Dpg0.js",
"assets/life-CQ1aj7t2.js",
"assets/modulepreload-polyfill-B5Qt9EMX.js",
"assets/shared-DkC3n8uY.js",
"assets/sky-DTAl44Ci.js",
"assets/stars-DcUKx57J.js",
"assets/three-Bbua_nLW.js",
"films/index.html",
"films/v/colours-720p.jpg",
"films/v/day-and-night-720p.jpg",
"films/v/magnets-720p.jpg",
"films/v/moon-phases-720p.jpg",
"films/v/seed-to-plant-720p.jpg",
"films/v/shadows-720p.jpg",
"films/v/sink-or-float-720p.jpg",
"films/v/sound-720p.jpg",
"films/v/states-of-matter-720p.jpg",
"fonts/LICENSE-fontsource-amiri.txt",
"fonts/LICENSE-fontsource-baloo-da-2.txt",
"fonts/amiri-arabic-400-normal.woff2",
"fonts/amiri-arabic-700-normal.woff2",
"fonts/amiri-latin-400-normal.woff2",
"fonts/amiri-latin-700-normal.woff2",
"fonts/baloo-da-2-bengali-500-normal.woff2",
"fonts/baloo-da-2-bengali-700-normal.woff2",
"fonts/baloo-da-2-bengali-800-normal.woff2",
"fonts/baloo-da-2-latin-500-normal.woff2",
"fonts/baloo-da-2-latin-700-normal.woff2",
"fonts/baloo-da-2-latin-800-normal.woff2",
"fonts/fonts.css",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/maskable-512.png",
"licenses/three-LICENSE.txt",
"manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.(mp4|apk)$/.test(url.pathname)) return;               // large files: straight from the network
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const fresh = fetch(e.request).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit);
      return hit || fresh;                                        // saved copy first, updated in the background
    })
  );
});
