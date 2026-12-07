/* Cofre Didáctico · Mi biblioteca · funcionamiento sin conexión
   Solo controla biblioteca.html (no toca el resto de la web).
   - La página: primero internet; si no hay señal, la última copia guardada.
   - Herramientas (vendor/ y bib/, con versión en la dirección), logo e íconos: guardados en el dispositivo.
   - Catálogo (productos.json): primero la red (lo último publicado); sin red, la copia guardada.
   - Portadas (wsrv.nl): se muestran al instante desde el dispositivo y se renuevan de fondo (máx. 160).
   - Los datos de la docente y las descargas siempre van por internet (no se guardan acá). */
const CACHE = 'cofre-biblioteca-v9', PORTADAS = 'cofre-biblioteca-portadas';
const BASE = ['./biblioteca.html', './logo.png', './icon192.png', './biblioteca.webmanifest',
  './vendor/pdf-lib.min.js', './vendor/pdf-lib-cifrado.min.js', './vendor/qrcode.js', './vendor/pdf.min.js', './vendor/pdf.worker.min.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(BASE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cofre-biblioteca-') && k !== CACHE && k !== PORTADAS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'wsrv.nl') { e.respondWith(portada(req)); return; }
  if (url.origin !== location.origin) return;
  const p = url.pathname;
  if (req.mode === 'navigate' || p.endsWith('/biblioteca.html')) {
    // siempre pregunta al servidor si hay una versión nueva (así las actualizaciones se ven enseguida)
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put('./biblioteca.html', r.clone())); return r; })
      .catch(() => caches.match('./biblioteca.html')));
    return;
  }
  if (p.endsWith('/productos.json')) {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const nuevo = await Promise.race([fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null), new Promise((ok) => setTimeout(ok, 4000, null))]);
      if (nuevo && nuevo.ok) return nuevo;
      return (await c.match(req, { ignoreSearch: true })) || nuevo || new Response('{"productos":[]}', { headers: { 'Content-Type': 'application/json' } });
    }));
    return;
  }
  if (/\/(vendor\/|bib\/|logo\.png|icon\d+\.png|biblioteca\.webmanifest)/.test(p)) {
    e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone())); return r; })));
  }
});

// portadas: primero la copia guardada (instantáneo y sin internet); de fondo se trae la versión nueva
async function portada(req) {
  const c = await caches.open(PORTADAS), guardada = await c.match(req);
  const red = fetch(req).then(async (r) => { if (r.ok || r.type === 'opaque') { await c.put(req, r.clone()); const ks = await c.keys(); for (let i = 0; i < ks.length - 160; i++) await c.delete(ks[i]); } return r; }).catch(() => null);
  return guardada || (await red) || new Response('', { status: 504 });
}
