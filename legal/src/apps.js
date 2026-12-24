/* ---------- apps de iPhone, Android y Windows ----------
   Las apps ponen window.WCAPP = { so: 'ios' | 'android' | 'windows', v } antes de abrir la página. Lo que ellas pueden pedir está en window.WCLegal.
   Con el teléfono se habla por mensajes (nativo/manda); la de Windows es la página de siempre, servida desde el mismo equipo. */
const APP = window.WCAPP && /^(ios|android|windows)$/.test(window.WCAPP.so) ? window.WCAPP : null;
/* En las tiendas de teléfonos no se puede vender por fuera ni invitar a hacerlo: ahí no salen precios ni pagos */
const sinTienda = () => nativo();
const partesA = new Map(), libsA = new Map();
window.WCLegal = {
  v: 1,
  guarda: async () => { try { if (doc && sucio) await guardar(); } catch (e) { /* se avisa en pantalla */ } return !sucio; },
  /* Lo que cerraría el botón "atrás". false: no había nada abierto */
  atras: () => { if (document.body.classList.contains('lectura')) { lectura(false); return true; } if (!$('#velo').hidden) { cerrar(); return true; } if (!$('#menu').hidden) { cierraMenu(); return true; } if (!$('#inicio').hidden && doc) { cierraInicio(); return true; } return false; },
  abre: f => { destino = 'abrir'; return recibe(f.name, f.base64, f.mimeType || ''); },
  /* Un archivo grande llega en trozos: { id, i, n, d (base64), name, mimeType, para: 'abrir' | 'elegido' | 'lib' } */
  parte: p => { let q = partesA.get(p.id); if (!q) partesA.set(p.id, q = []); q[p.i] = p.d; if (q.filter(x => x !== undefined).length < p.n) return; partesA.delete(p.id); const b = q.join(''); if (p.para === 'lib') { const l = libsA.get(p.name); if (l) { libsA.delete(p.name); l[0](b); } return; } if (p.para === 'abrir') return window.WCLegal.abre({ name: p.name, base64: b, mimeType: p.mimeType }); return recibe(p.name, b, p.mimeType || ''); },
  sinLib: f => { const l = libsA.get(f); if (l) { libsA.delete(f); l[1](new Error('falta una parte de la app')); } },
  dice: t => avisa(String(t).slice(0, 200))
};
/* En el teléfono, las piezas de lib/ vienen dentro de la app, así funcionan sin internet */
const libApp = f => new Promise((s, n) => { libsA.set(f, [s, n]); manda({ type: 'LIB', name: f }); setTimeout(() => window.WCLegal.sinLib(f), 20000); }).then(b => { const e = document.createElement('script'); e.textContent = new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0))); document.head.append(e); });
