// Generado por legal/build.js desde legal/src/sw.js. Guarda WC Legal para usarlo sin internet.
const COPIA = 'wc-legal-11a4688b306d', ARCHIVOS = ['./', 'manifest.webmanifest', 'iconos/180.png', 'iconos/192.png', 'iconos/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(COPIA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wc-legal-') && x !== COPIA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const base = new URL('./', self.location), u = new URL(e.request.url), r = u.origin === base.origin && u.pathname.startsWith(base.pathname) ? u.pathname.slice(base.pathname.length) : null;
  if (e.request.method !== 'GET' || r === null) return;
  // Con internet siempre se usa la versión más nueva; el resto del sitio (anterior/) no se toca
  if (r === '' || r === 'index.html') e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match('./', { cacheName: COPIA })));
  else if (ARCHIVOS.includes(r)) e.respondWith(caches.match(e.request, { cacheName: COPIA }).then(x => x || fetch(e.request)));
});
