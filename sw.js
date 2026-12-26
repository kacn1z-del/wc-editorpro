// Generado por legal/build.js desde legal/src/sw.js. Guarda WC Legal para usarlo sin internet.
const COPIA = 'wc-legal-2e7e18d9764f', LIB = 'wc-legal-lib-1', ARCHIVOS = ['./', 'manifest.webmanifest', 'iconos/180.png', 'iconos/192.png', 'iconos/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(COPIA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wc-legal-') && x !== COPIA && x !== LIB).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const base = new URL('./', self.location), u = new URL(e.request.url), r = u.origin === base.origin && u.pathname.startsWith(base.pathname) ? u.pathname.slice(base.pathname.length) : null;
  // Archivo que llega con "Compartir" de Android: se deja en una caja aparte y la página lo recoge
  if (e.request.method === 'POST' && r === 'recibir') { e.respondWith((async () => { try { const l = (await e.request.formData()).getAll('archivo').filter(f => f && f.name).slice(0, 5); await caches.delete('wc-recibido'); const c = await caches.open('wc-recibido'); for (let i = 0; i < l.length; i++) await c.put(new URL('recibido/' + i, base), new Response(l[i], { headers: { 'Content-Type': l[i].type || 'application/octet-stream', 'X-Nombre': encodeURIComponent(l[i].name) } })); } catch (x) { /* la página avisa */ } return Response.redirect(new URL('./#recibido', base), 303); })()); return; }
  if (e.request.method !== 'GET' || r === null) return;
  // Con internet siempre se usa la versión más nueva; el resto del sitio (anterior/) no se toca
  if (r === '' || r === 'index.html') e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match('./', { cacheName: COPIA })));
  // Lector de PDF y de fotos: se guarda la primera vez que se usa
  else if (r.startsWith('lib/')) e.respondWith(caches.open(LIB).then(c => c.match(e.request).then(x => x || fetch(e.request).then(q => { if (q.ok) c.put(e.request, q.clone()); return q; }))));
  // Iconos y manifiesto: también primero internet, para que un logo nuevo salga de una vez
  else if (ARCHIVOS.includes(r)) e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(q => q.ok ? q : Promise.reject()).catch(() => caches.match(e.request, { cacheName: COPIA, ignoreSearch: true }).then(x => x || Response.error())));
});
