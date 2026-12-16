/* Joy Map service worker: app works offline, map tiles are cached as you use the map. */
const VERSION = 'bs-shell-v5';
const TILES = 'bs-tiles-v1';
const SHELL = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest',
  'vendor/maplibre-gl.js', 'fonts/fonts.css', 'fonts/baloo-da-2-bengali-500-normal.woff2', 'fonts/baloo-da-2-bengali-700-normal.woff2', 'fonts/baloo-da-2-bengali-800-normal.woff2', 'fonts/baloo-da-2-latin-500-normal.woff2', 'fonts/baloo-da-2-latin-700-normal.woff2', 'fonts/baloo-da-2-latin-800-normal.woff2', 'vendor/maplibre-gl.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bs-shell-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isTile = u =>
  (u.hostname === 'tiles.openfreemap.org' && /\.(pbf|png|webp|jpg)$/.test(u.pathname)) ||
  (u.hostname === 'data.geopf.fr' && u.pathname === '/wmts');
const isMapMeta = u => u.hostname === 'tiles.openfreemap.org'; // styles, TileJSON, sprite json

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  // app shell: serve cached copy instantly, refresh in background
  if (u.origin === self.location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || new Response('Offline', { status: 503 });
    }));
    return;
  }

  // map tiles + fonts: cache first, network fallback (and store)
  if (isTile(u)) {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(req.url);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r.ok) c.put(req.url, r.clone());
        return r;
      } catch {
        return new Response(null, { status: 204 }); // empty tile when offline
      }
    }));
    return;
  }

  // styles / TileJSON / sprite json: network first, cached copy when offline
  if (isMapMeta(u)) {
    e.respondWith(caches.open(TILES).then(async c => {
      try {
        const r = await fetch(req);
        if (r.ok) c.put(req.url, r.clone());
        return r;
      } catch {
        return (await c.match(req.url)) || new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } });
      }
    }));
  }
  // everything else (search, routing, transit) goes straight to the network
});
