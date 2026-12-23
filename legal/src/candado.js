/* ---------- almacenamiento y candado ----------
   Todo se guarda en IndexedDB. Con contraseña, cada registro queda cifrado (AES-GCM de 256 bits) con una llave al azar, y esa llave
   se guarda dos veces en "_llave": envuelta con la contraseña y envuelta con el código de recuperación. La llave abierta solo vive en
   la memoria de esta pestaña. Las operaciones van en fila, para que leer después de escribir siempre dé lo último. */
const CAND = (() => {
  const te = new TextEncoder(), td = new TextDecoder(), VUELTAS = 600000, azar = n => crypto.getRandomValues(new Uint8Array(n)), ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const deClave = async (t, s, n, usos) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: s, iterations: n }, await crypto.subtle.importKey('raw', te.encode(t), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, usos);
  const cierra = async (k, bytes, id) => { const i = azar(12); return { i, d: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: i, additionalData: te.encode(id) }, k, bytes)) }; }, abre = async (k, x, id) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: x.i, additionalData: te.encode(id) }, k, x.d));
  const envuelve = async (t, cruda) => { const s = azar(16); return { s, n: VUELTAS, ...await cierra(await deClave(t, s, VUELTAS, ['encrypt']), cruda, 'llave') }; }, desenvuelve = async (t, q) => { if (!(q.n >= 1000 && q.n <= 5e6)) throw new Error('dañado'); return abre(await deClave(t, q.s, q.n, ['decrypt']), q, 'llave'); };
  return {
    hay: () => !!(window.crypto && crypto.subtle && crypto.getRandomValues), azar, cierra, abre, envuelve, desenvuelve, te, td, normaliza: t => String(t).normalize('NFC'),
    codigo: () => { let o = ''; while (o.length < 25) for (const b of azar(40)) if (b < 248 && o.length < 25) o += ABC[b % 31]; return o.match(/.{5}/g).join('-'); }, limpiaCod: t => String(t).toUpperCase().replace(/[^A-Z0-9]/g, ''), importa: c => crypto.subtle.importKey('raw', c, 'AES-GCM', false, ['encrypt', 'decrypt'])
  };
})();
const BD = (() => {
  let db, K = null /* { id, k } */, cola = Promise.resolve(), ido = false; const mem = new Map();
  const abre = new Promise(r => { try { const q = indexedDB.open('wc-legal', 1); q.onupgradeneeded = () => q.result.createObjectStore('d', { keyPath: 'id' }); q.onsuccess = () => { db = q.result; r(); }; q.onerror = () => r(); } catch (e) { r(); } });
  const fila = f => { const p = cola.then(f); cola = p.catch(() => {}); return p; };
  /* Otra pestaña puso, cambió o quitó la contraseña: esta no puede seguir con lo que sabía */
  const ajena = () => { if (!ido) { ido = true; location.reload(); } }, igual = l => (l ? l.id2 : '') === (K ? K.id : '');
  const lee = f => new Promise((s, n) => { const t = db.transaction('d', 'readonly'), q = f(t.objectStore('d')); t.oncomplete = () => s(q.result); t.onerror = t.onabort = () => n(t.error); });
  const escribe = f => new Promise((s, n) => { const t = db.transaction('d', 'readwrite'), o = t.objectStore('d'), g = o.get('_llave'); let mal = false; g.onsuccess = () => { if (!igual(g.result)) { mal = true; t.abort(); } else f(o); }; t.oncomplete = () => s(); t.onerror = t.onabort = () => { if (mal) ajena(); n(t.error || new Error('no se pudo guardar')); }; });
  const cifR = async (k, o) => ({ id: o.id, z: 1, ...await CAND.cierra(k, CAND.te.encode(JSON.stringify(o)), o.id) }), desR = async r => { if (!r || !r.z) return r; if (!K) { ajena(); throw new Error('cerrado'); } return JSON.parse(CAND.td.decode(await CAND.abre(K.k, r, r.id))); };
  const llave = async () => { await abre; return db ? await lee(s => s.get('_llave')) : null; }, abreCon = async (l, t, cod) => { const c = await CAND.desenvuelve(cod ? CAND.limpiaCod(t) : CAND.normaliza(t), cod ? l.r : l.p); K = { id: l.id2, k: await CAND.importa(c) }; return c; };
  const B = {
    pon: o => fila(async () => { await abre; if (!db) return void mem.set(o.id, structuredClone(o)); const r = K ? await cifR(K.k, o) : o; await escribe(s => s.put(r)); if (B.alCambiar) B.alCambiar(o.id); }),
    ids: () => fila(async () => { await abre; return db ? (await lee(s => s.getAllKeys())).filter(x => x !== '_llave') : [...mem.keys()]; }),
    da: i => fila(async () => { await abre; return db ? desR(await lee(s => s.get(i))) : mem.get(i); }),
    borra: i => fila(async () => { await abre; if (!db) return void mem.delete(i); await escribe(s => s.delete(i)); if (B.alCambiar) B.alCambiar(i); }),
    /* Con candado no se abren las versiones viejas: nadie las pide desde aquí y pesan mucho */
    todos: () => fila(async () => { await abre; if (!db) return [...mem.values()]; const l = (await lee(s => s.getAll())).filter(x => x.id !== '_llave' && !(x.z && x.id.startsWith('_ver'))), o = await Promise.all(l.map(x => desR(x).catch(e => { console.error('No se pudo abrir ' + x.id); return null; }))); return o.filter(Boolean); }),
    persiste: () => abre.then(() => !!db), llave, cerrado: async () => !K && !!await llave(), conClave: () => !!K,
    abrir: (t, cod) => fila(async () => { const l = await llave(); if (!l) return; await abreCon(l, t, cod); }),
    activar: (clave, cod) => fila(async () => { await abre; if (!db) throw new Error('este navegador no deja guardar'); if (K || await llave()) throw new Error('ya tiene contraseña'); const c = CAND.azar(32), k = await CAND.importa(c), id2 = 'k' + Date.now().toString(36) + CAND.azar(1)[0], l = { id: '_llave', id2, p: await CAND.envuelve(CAND.normaliza(clave), c), r: await CAND.envuelve(CAND.limpiaCod(cod), c) }, L = await lee(s => s.getAll()), N = await Promise.all(L.map(o => cifR(k, o)));
      await escribe(s => { for (const r of N) s.put(r); s.put(l); }); K = { id: id2, k }; }),
    cambiar: (vieja, nueva, cod, esCod) => fila(async () => { const l = await llave(); if (!l) throw new Error('no hay contraseña'); const c = await abreCon(l, vieja, esCod), n = { ...l, p: await CAND.envuelve(CAND.normaliza(nueva), c), ...(cod ? { r: await CAND.envuelve(CAND.limpiaCod(cod), c) } : {}) }; await escribe(s => s.put(n)); }),
    quitar: clave => fila(async () => { const l = await llave(); if (!l) return; await abreCon(l, clave); const N = await Promise.all((await lee(s => s.getAll())).filter(x => x.id !== '_llave').map(desR)); await escribe(s => { for (const r of N) s.put(r); s.delete('_llave'); }); K = null; }),
    vaciar: () => fila(async () => { await abre; if (db) await new Promise((s, n) => { const t = db.transaction('d', 'readwrite'); t.objectStore('d').clear(); t.oncomplete = s; t.onerror = t.onabort = () => n(t.error); }); })
  };
  return B;
})();
/* Respaldo con contraseña: el archivo dice qué es, y todo lo demás va cifrado */
const b64R = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }, deR = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function cierraResp(texto, clave) { const c = CAND.azar(32), q = await CAND.envuelve(CAND.normaliza(clave), c), x = await CAND.cierra(await CAND.importa(c), CAND.te.encode(texto), 'respaldo'); return JSON.stringify({ app: 'wc-legal', v: 2, cif: { s: b64R(q.s), n: q.n, i: b64R(q.i), d: b64R(q.d), xi: b64R(x.i), x: b64R(x.d) } }); }
async function abreResp(j, clave) { const q = j.cif, c = await CAND.desenvuelve(CAND.normaliza(clave), { s: deR(q.s), n: q.n, i: deR(q.i), d: deR(q.d) }); return CAND.td.decode(await CAND.abre(await CAND.importa(c), { i: deR(q.xi), d: deR(q.x) }, 'respaldo')); }
