/* ---------- PDF a texto, texto de fotos, cámara e imagen del documento ----------
   Se inserta dentro de app.js. Usa pdf.js y Tesseract, que están en lib/ y se cargan solo cuando hacen falta.
   Todo se procesa en el aparato: ni el PDF ni la foto salen a internet. */
const LIB = 'lib/', cargados = {};
const traeJs = f => cargados[f] = cargados[f] || (APP && nativo() ? libApp(f).catch(() => redJs(f)) : redJs(f)), redJs = f => new Promise((s, n) => { const e = document.createElement('script'); e.src = LIB + f; e.onload = s; e.onerror = () => { delete cargados[f]; e.remove(); n(new Error('falta descargar una parte. Conectate a internet una vez y probá de nuevo')); }; document.head.append(e); });
async function abrePdf(u8) { await traeJs('pdf.worker.min.js'); await traeJs('pdf.min.js'); /* con el trabajador ya cargado, funciona sin proceso aparte */ return pdfjsLib.getDocument({ data: u8, isEvalSupported: false, disableFontFace: false, verbosity: 0 }).promise; }
const deB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));

/* Une los trozos de texto de una página en renglones y los renglones en párrafos */
function parrafosPdf(items, ancho) {
  const L = []; let u = null;
  for (const it of items) { if (!it.str && !it.hasEOL) continue; const [a, b, , d, x, y] = it.transform, z = Math.hypot(a, b) || Math.abs(d) || it.height; if (it.str) { if (!u || Math.abs(y - u.y) > Math.max(2, Math.min(z, u.z) * .45) || x < u.x2 - u.z * 2) { u = { x, y, z, x2: x, t: '', n: 0, neg: 0 }; L.push(u); } if (u.t && !/\s$/.test(u.t) && !/^\s/.test(it.str) && x - u.x2 > z * .18) u.t += ' '; u.t += it.str; u.x2 = x + it.width; if (it.str.trim()) { u.z = Math.max(u.n ? u.z : 0, z); u.n += it.str.length; if (/bold|black|heavy/i.test(it.fuente || '')) u.neg += it.str.length; } } }
  const R = L.map(l => ({ ...l, t: l.t.replace(/\s+/g, ' ').trim() })).filter(l => l.t); if (!R.length) return [];
  const med = v => v.slice().sort((a, b) => a - b)[v.length >> 1], z0 = med(R.flatMap(l => Array(Math.ceil(l.n / 10)).fill(l.z))), izq = Math.min(...R.map(l => l.x)), der = Math.max(...R.map(l => l.x2)), sal = R.slice(1).map((l, i) => R[i].y - l.y).filter(q => q > 0 && q < z0 * 4), s0 = sal.length ? med(sal) : z0 * 1.3, P = [];
  R.forEach((l, i) => { const a = R[i - 1], g = a ? a.y - l.y : 0, p = P[P.length - 1], medio = (l.x + l.x2) / 2, cen = Math.abs(medio - ancho / 2) < ancho * .03 && l.x > izq + ancho * .06, tit = l.z > z0 * 1.18, ini = /^([•●▪◦–-]|\(?\d{1,3}[.)]|\(?[a-z][.)])\s/i.test(l.t);
    const nuevo = !p || g > s0 * 1.35 || g < 0 || ini || Math.abs(l.z - a.z) > 1.2 || tit !== p.tit || cen !== p.cen && !(p.cen && l.x <= izq + 3 && 0) || a.x2 < der - (der - izq) * .22 && /[.:;!?”"]$/.test(a.t) || l.x > izq + z0 && a.x <= izq + z0 * .4 && !cen && p.x <= izq + z0 * .4 && /[.:;]$/.test(a.t);
    if (nuevo) P.push({ t: l.t, tit, cen, x: l.x, neg: l.neg > l.n * .8 }); else p.t += /[\p{L}]-$/u.test(p.t) && /^\p{Ll}/u.test(l.t) ? '\u00ad' + l.t : ' ' + l.t; });
  return P.map(p => ({ ...p, t: p.t.replace(/-\u00ad/g, '') }));
}
async function pdfHTML(b64, dice = avisa) {
  const d = await abrePdf(deB64(b64)), n = d.numPages; if (n > 400) throw new Error('el PDF tiene más de 400 páginas'); let h = '', letras = 0; const pags = [];
  for (let i = 1; i <= n; i++) { if (i % 10 === 0) dice(`Leyendo la página ${i} de ${n}…`); const p = await d.getPage(i), c = await p.getTextContent(); c.items.forEach(x => { try { const f = x.fontName && p.commonObjs.has(x.fontName) && p.commonObjs.get(x.fontName); x.fuente = f && f.name || ''; } catch (e) { x.fuente = ''; } }); const l = parrafosPdf(c.items, p.view[2] - p.view[0]); letras += l.reduce((s, x) => s + x.t.length, 0); pags.push(l); }
  if (letras < n * 15) return { d, n, escaneado: true };
  /* encabezados, pies y números que se repiten en casi todas las hojas */
  const k = x => x.t.replace(/\d+/g, '#').toLowerCase(), cu = new Map(); if (n > 2) pags.forEach(l => new Set([l[0], l[l.length - 1]].filter(Boolean).map(k)).forEach(x => cu.set(x, (cu.get(x) || 0) + 1)));
  pags.forEach((l, i) => l.forEach((x, j) => { if ((j === 0 || j === l.length - 1) && (/^(p[áa]g(ina|\.)? )?\d{1,3}( ?(de|\/) ?\d{1,3})?$/i.test(x.t) || cu.get(k(x)) > n * .6 && x.t.length < 120)) return; const t = esc(x.t); if (h && i && j === 0 && !x.tit && !x.cen && /^\p{Ll}/u.test(x.t) && /[^.:;!?>]<\/p>$/.test(h)) { h = h.slice(0, -4) + ' ' + t + '</p>'; return; } h += x.tit && x.t.length < 160 ? `<h${x.cen ? 1 : 2}>${t}</h${x.cen ? 1 : 2}>` : `<p${x.cen ? ' style="text-align:center"' : x.t.length > 140 ? ' style="text-align:justify"' : ''}>${x.neg ? `<b>${t}</b>` : t}</p>`; }));
  return { html: h, n };
}
async function hojaPdf(d, i, ancho) { const p = await d.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: ancho / v0.width }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: x, viewport: v }).promise; p.cleanup(); return c; }

/* Reconocer el texto de una imagen */
let lector = null;
async function reconoce(cs, dice) {
  if (typeof WebAssembly !== 'object' || !window.Worker) throw new Error('este aparato no puede reconocer texto'); await traeJs('tess/tesseract.min.js'); const base = new URL(LIB + 'tess/', document.baseURI).href;
  if (!lector) { dice('Preparando el lector. La primera vez descarga unos 5 MB…'); const est = m => { if (m.status === 'recognizing text' && reconoce.f) reconoce.f(m.progress); }; try { lector = await Promise.race([Tesseract.createWorker('spa', 1, { workerPath: base + 'worker.min.js', corePath: base + 'tesseract-core-simd-lstm.wasm.js', langPath: base.replace(/\/$/, ''), cacheMethod: 'none', gzip: true, logger: est, errorHandler: () => 0 }), new Promise((s, n) => setTimeout(() => n(new Error('tardó demasiado en prepararse')), 90e3))]); } catch (e) { throw new Error(/tardó/.test(e && e.message) ? e.message : 'no se pudo preparar el lector. Hace falta internet la primera vez, y un iPhone con iOS 16.4 o más nuevo'); } }
  const o = []; for (const [i, c] of cs.entries()) { reconoce.f = p => dice(`Leyendo${cs.length > 1 ? ` la hoja ${i + 1} de ${cs.length}` : ''}… ${Math.round(p * 100)} %`); const r = await lector.recognize(typeof c === 'function' ? await c() : c); o.push(r.data); } reconoce.f = null; return o;
}
const ocrHTML = ds => ds.map(d => d.text.split(/\n\s*\n/).map(p => p.replace(/(\p{L})-\n(?=\p{Ll})/gu, '$1').replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).map(p => `<p${p.length > 140 ? ' style="text-align:justify"' : ''}>${esc(p)}</p>`).join('')).join('') || '';
const lienzo = async (src, max) => { const i = new Image(); i.src = src; try { await i.decode(); } catch (e) { throw new Error('no se pudo leer la foto'); } const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c; };
const espera = t => { const c = panel(t, '<p class="res" id="esp" role="status">Un momento…</p>'); return m => { const e = $('#esp'); if (e && c.contains(e)) e.textContent = m; }; };
async function textoDeFoto(src) {
  const g = rango, dice = espera('Texto de una foto'); try { const [r] = await reconoce([await lienzo(src, 2600)], dice), t = r.text.trim(); if (!$('#esp')) return; if (t.length < 3) { cerrar(); return avisa('No encontré texto en la foto. Probá con más luz y la hoja derecha.'); }
    const c = panel('Texto de una foto', `<p class="nota">Revisalo antes de usarlo: puede confundir letras y números. Seguridad de la lectura: ${Math.round(r.confidence)} %.</p><label class="c">Texto<textarea id="oct" rows="12">${esc(new DOMParser().parseFromString(ocrHTML([r]), 'text/html').body.innerHTML.replace(/<\/p><p[^>]*>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))}</textarea></label><button class="ppal">Insertar</button>`); c.querySelector('.ppal').onclick = () => { const x = $('#oct').value.trim(); cerrar(); rango = g; restaura(true); if (x) insertaBloque(x.split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')); };
  } catch (e) { cerrar(); avisa('No se pudo leer: ' + e.message); }
}
async function abrePDF(n, b) {
  const r = await pdfHTML(b); if (!r.escaneado) return r.html; const k = r.n;
  if (k > 30) throw new Error(`es un PDF escaneado de ${k} hojas. Se pueden leer hasta 30 por vez`);
  return new Promise((s, no) => { const c = panel('PDF escaneado', `<p>Este PDF es una imagen: no trae letras. Se puede reconocer el texto de ${k === 1 ? 'su hoja' : `sus ${k} hojas`}; tarda unos segundos por hoja.</p><button class="ppal">Reconocer el texto</button><p class="nota" style="margin-top:12px">Se hace en este aparato. El PDF no se envía a ningún lado. Hay que revisar el resultado.</p>`); c.querySelector('.ppal').onclick = async () => { const dice = espera('PDF escaneado'); try { const o = await reconoce(Array.from({ length: k }, (_, i) => () => hojaPdf(r.d, i + 1, 1800)), dice); cerrar(); s(ocrHTML(o) || '<p><br></p>'); } catch (e) { cerrar(); no(e); } }; });
}

/* Elegir una foto o usar la cámara */
function pideFoto(f, camara) {
  if (nativo()) { destino = f; return manda({ type: 'OPEN_GALLERY' }); }
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (camara) i.setAttribute('capture', 'environment'); i.id = 'cam'; i.hidden = true; $('#cam') && $('#cam').remove(); document.body.append(i);
  i.onchange = async () => { const x = i.files[0]; i.remove(); if (x) usaFoto(f, `data:${x.type || 'image/jpeg'};base64,` + await b64(x)); }; i.click();
}
async function usaFoto(f, src) { try { if (f === 'ocr') return await textoDeFoto(src); const c = await lienzo(src, 1600), w = Math.round(Math.min(anchoUtil(), 420, c.width)); restaura(); insertaBloque(`<p style="text-align:center"><img src="${c.toDataURL('image/jpeg', .85)}" width="${w}" height="${Math.round(w * c.height / c.width)}"></p><p><br></p>`); } catch (e) { avisa('No se pudo usar la foto: ' + e.message); } }

/* El documento como imagen: una por hoja */
async function guardaPNG() {
  cerrar(); avisa('Haciendo la imagen…'); try { const u = await bytesPDF(); if (!u) return; const d = await abrePdf(u), n = d.numPages, sc = async i => (await hojaPdf(d, i, n > 15 ? 1240 : 1700)).toDataURL('image/png').split(',')[1];
    if (n === 1) await entrega(await sc(1), nombre() + '.png', 'image/png'); else { const z = new JSZip(); for (let i = 1; i <= n; i++) { if (i % 5 === 0) avisa(`Hoja ${i} de ${n}…`); z.file(`${nombre()} ${String(i).padStart(String(n).length, '0')}.png`, await sc(i), { base64: true }); } await entrega(await z.generateAsync({ type: 'base64' }), nombre() + ' en imagenes.zip', 'application/zip'); } avisa(n === 1 ? 'Imagen lista' : `Listo: ${n} imágenes en un archivo .zip`);
  } catch (e) { avisa('No se pudo crear la imagen: ' + e.message); }
}
Object.assign(A, { png: () => final(guardaPNG), camara: () => { restaura(); pideFoto('foto', true); }, ocr: () => { restaura(); pideFoto('ocr'); }, abrirPdf: () => { cerrar(); pideArchivo('abrir', '.pdf'); } });
