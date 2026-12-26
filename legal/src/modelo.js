/* Modelo del documento: HTML del editor <-> bloques. Word y el comparador trabajan sobre bloques.
   bloque: {t:'p',estilo,align,sangria,lista:{tipo,nivel,id,f,ini} (f: formato del número; ini: primer número),clausula,cid,salto,tc,runs:[...]} | {t:'tabla',borde,tc,filas:[[{bloques}]]}
   run: {x,b,i,u,s,tam,fuente,color,fondo,tc:'ins'|'del',fm,cm,ref,link} | {img,w,h,fig} (fig: datos para volver a editar la figura) | {nota:'texto de la nota', fin (nota al final)} | {mk:'marcador'}
   cp: 'Figura:id' (número de una figura o tabla); rf: 'id' o 'id|p' (referencia a un marcador o figura, o a su página). En link, '#id' lleva a un marcador.
   fm: formato que tenía antes el texto (cambio de formato marcado), en JSON.
   nc: número de columnas de la sección donde está el bloque (2 o 3).
   sig: no separar del párrafo siguiente; jun: no partir entre hojas; fondo y marco ('caja','izq','sup','inf','aye'): sombreado y borde del párrafo.
   pm: formato que tenía antes el párrafo (cambio marcado), en JSON. cap en un run: 'may' o 'ver' (versalitas).
   Celda: {bloques,cs,rs (filas que ocupa),va:'middle'|'bottom',fondo}. tabla.mx: de qué libro, hoja y celdas de Matriz Contable salió. tabla.cab: la primera fila se repite en cada hoja.
   or: 'h' u 'v', posición de la hoja de los bloques que van en otra posición que el resto (<div class="giro" data-o="h">).
   tabs: posiciones de tabulación del párrafo ('468r.,113l': puntos, alineación y relleno); en el texto, '\t' es una tabulación.
   Bloques especiales sin texto: {linea} (línea horizontal) e {indice} (se arma con los títulos). */
const Modelo = (() => {
  const ORD_U = ['PRIMERA','SEGUNDA','TERCERA','CUARTA','QUINTA','SEXTA','SÉPTIMA','OCTAVA','NOVENA'];
  const ORD_D = ['','DÉCIMA','VIGÉSIMA','TRIGÉSIMA','CUADRAGÉSIMA','QUINCUAGÉSIMA','SEXAGÉSIMA','SEPTUAGÉSIMA','OCTOGÉSIMA','NONAGÉSIMA'];
  const ordinal = n => n < 10 ? ORD_U[n - 1] : n > 99 ? 'CLÁUSULA ' + n : ORD_D[Math.floor(n / 10)] + (n % 10 ? ' ' + ORD_U[n % 10 - 1] : '');
  const masc = s => s.replace(/A(?= |$)/g, 'O');
  const ORDINALES = Array.from({ length: 99 }, (_, i) => ordinal(i + 1)).flatMap(o => [o, masc(o)]).sort((a, b) => b.length - a.length);
  const RE_CL = new RegExp('^\\s*(' + ORDINALES.join('|') + ')(?=\\s*[.:\\-–])');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const BLOQUE = /^(P|DIV|H[1-6]|LI|UL|OL|BLOCKQUOTE|TABLE|PRE|SECTION|ARTICLE|HEADER|FOOTER|HR)$/;
  const ESTILO = { H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h5', H6: 'h6', BLOCKQUOTE: 'cita' };
  const TAM = { 1: 8, 2: 10, 3: 12, 4: 14, 5: 18, 6: 24, 7: 36 };

  function hex(c) {
    if (!c || c === 'transparent' || c === 'inherit' || /^rgba\(.*,\s*0\)$/.test(c)) return null;
    let m = c.match(/^#([0-9a-f]{6})$/i); if (m) return m[1].toLowerCase();
    m = c.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i); if (m) return (m[1] + m[1] + m[2] + m[2] + m[3] + m[3]).toLowerCase();
    m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (m) return [1, 2, 3].map(i => (+m[i]).toString(16).padStart(2, '0')).join('');
    return null;
  }
  const ID = /^[\p{L}_][\p{L}\d_]{0,39}$/u, enlace = u => { u = String(u || '').trim(); if (u[0] === '#') return ID.test(u.slice(1)) ? u : ''; if (/^www\./i.test(u)) u = 'https://' + u; else if (/^[^\s@:/]+@[^\s@/]+\.\w+$/.test(u)) u = 'mailto:' + u; return /^(https?:\/\/|mailto:|tel:)[^\s"<>]+$/i.test(u) ? u : ''; };
  const UN = { px: .75, pt: 1, in: 72, cm: 28.3465, mm: 2.83465 }, pt = v => { const m = /^(-?[\d.]+)(pt|px|in|cm|mm)$/.exec(v || ''); return m ? Math.round(m[1] * UN[m[2]] * 2) / 2 : v === '0' ? 0 : null; };
  /* Espaciado del párrafo: il = interlineado, an/de = espacio antes/después (pt), prim = primera línea (pt) */
  const TABS = /^\d{1,4}(\.\d)?[lcrd][._-]?(,\d{1,4}(\.\d)?[lcrd][._-]?){0,11}$/;
  const VIN = { vc: '✅', vf: '➡️', ve: '⭐', vd: '🔹', vp: '📌', vg: '–', vs: '▪' }, vinDe = f => { const m = /^u([0-9a-f]{2,5})$/.exec(f || ''); return m ? String.fromCodePoint(parseInt(m[1], 16)) : VIN[f] || ''; };
  const RE_MT = /^(solid|double|dashed|dotted),\d{1,2}(\.\d{1,2})?,[0-9a-f]{6}$/; // borde del párrafo: estilo, grosor en puntos y color
  const ESP = ['il', 'an', 'de', 'prim', 'sig', 'jun', 'fondo', 'marco', 'mt', 'tabs', 'pm', 'ep', 'bcol', 'dr', 'bk'];
  function espacio(s, h) {
    const l = s.getPropertyValue('--il') || (/%$/.test(s.lineHeight) ? parseFloat(s.lineHeight) / 100 : /^[\d.]+$/.test(s.lineHeight) ? s.lineHeight : ''), a = pt(s.marginTop), d = pt(s.marginBottom), p = pt(s.textIndent);
    if (+l >= .5 && +l <= 6) h.il = Math.round(l * 100) / 100; if (a >= 0 && a !== null && a <= 200) h.an = a; if (d >= 0 && d !== null && d <= 200) h.de = d; if (p && Math.abs(p) <= 200) h.prim = p; const r = pt(s.marginRight); if (r > 0 && r <= 400) h.dr = r;
  }

  /* Formato de un tramo en un orden fijo, para comparar y guardar */
  const FK = { b: 1, i: 1, u: 1, s: 1, tam: x => x > 0 && x <= 400, fuente: x => /^[\p{L}\d ,._-]{1,60}$/u.test(x), color: x => /^[0-9a-f]{6}$/.test(x), fondo: x => /^[0-9a-f]{6}$/.test(x), va: x => /^(sup|sub)$/.test(x), cap: x => /^(may|ver)$/.test(x), us: x => /^(double|thick|dotted|dashed|wavy)$/.test(x), uc: x => /^[0-9a-f]{6}$/.test(x), es: x => typeof x === 'number' && x >= -10 && x <= 40, oc: 1, s2: 1, bt: 1, so: 1, cn: 1, np: 1, po: x => typeof x === 'number' && x !== 0 && Math.abs(x) <= 60, ec: x => /^[a-z0-9]{4,12}$/.test(x) };
  const pinta = r => { const o = {}; for (const k in FK) if (r[k] && (FK[k] === 1 || FK[k](r[k]))) o[k] = FK[k] === 1 ? true : r[k]; return JSON.stringify(o); };
  const fmDe = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? pinta(o) : ''; } catch (e) { return ''; } };
  /* Lo mismo para el párrafo */
  const nu = (a, z) => x => typeof x === 'number' && x >= a && x <= z, FP = { estilo: x => /^(h[1-6]|cita)$/.test(x), align: x => /^(left|center|right|justify)$/.test(x), sangria: x => nu(.01, 40)(x), il: nu(.5, 6), an: nu(0, 200), de: nu(0, 200), prim: x => x !== 0 && nu(-200, 200)(x), dr: nu(.5, 400), sig: x => x === true, jun: x => x === true, fondo: x => /^[0-9a-f]{6}$/.test(x), marco: x => /^(caja|izq|sup|inf|aye)$/.test(x), mt: x => RE_MT.test(x), tabs: x => TABS.test(x), ep: x => /^[a-z0-9]{4,12}$/.test(x) };
  const pintaP = b => { const o = {}; for (const k in FP) if (b[k] != null && FP[k](b[k]) && !(k === 'align' && b[k] === 'left' && !/^h/.test(b.estilo))) o[k] = b[k]; return JSON.stringify(o); }, pmDe = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? pintaP(o) : ''; } catch (e) { return ''; } };
  const ponP = (b, s) => { const c = { ...b }; for (const k in FP) delete c[k]; return Object.assign(c, { estilo: 'normal', align: '', sangria: 0 }, JSON.parse(s)); };
  /* Columna en que empieza cada celda, contando las que bajan de filas anteriores */
  function rejilla(filas) { const oc = [], pos = []; let n = 0; for (const f of filas) { let j = 0; const p = []; for (const c of f) { while (oc[j] > 0) j++; p.push(j); for (let x = 0; x < (c.cs || 1); x++) oc[j + x] = -(c.rs || 1); j += c.cs || 1; } pos.push(p); n = Math.max(n, oc.length); for (let x = 0; x < oc.length; x++) oc[x] = oc[x] < 0 ? -oc[x] - 1 : Math.max(0, (oc[x] || 0) - 1); } return { n, pos }; }
  function formato(el, f) {
    const g = { ...f }, s = el.style || {}, n = el.nodeName;
    if (n === 'B' || n === 'STRONG') g.b = true;
    if (n === 'I' || n === 'EM') g.i = true;
    if (n === 'U') g.u = true;
    if (n === 'S' || n === 'STRIKE') g.s = true;
    if (n === 'SUP') g.va = 'sup'; if (n === 'SUB') g.va = 'sub'; if (/^(super|sub)$/.test(s.verticalAlign)) g.va = s.verticalAlign.slice(0, 3);
    if (n === 'INS' || n === 'DEL') { const a = (el.dataset.au || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60); if (a) g.au = a; else delete g.au; } if (n === 'INS') g.tc = 'ins';
    if (n === 'DEL') g.tc = 'del';
    if (n === 'FONT') { if (el.color) g.color = hex(el.color); if (el.face) g.fuente = el.face; if (el.size) g.tam = TAM[el.size]; }
    if (el.dataset && el.dataset.cm) g.cm = el.dataset.cm; if (el.dataset && el.dataset.fm) { const v = fmDe(el.dataset.fm); if (v) g.fm = v; }
    if (n === 'A') { const u = enlace(el.getAttribute('href')); if (u) g.link = u; }
    if (el.dataset && el.dataset.ref) g.ref = el.dataset.ref; if (n === 'SPAN' && /^[\p{L} ]{1,20}:/u.test(el.dataset.cp || '') && ID.test(el.dataset.cp.split(':')[1])) g.cp = el.dataset.cp; if (n === 'SPAN' && el.dataset.rf && ID.test(el.dataset.rf.replace(/\|p$/, ''))) g.rf = el.dataset.rf;
    if (s.fontWeight) g.b = s.fontWeight === 'bold' || +s.fontWeight >= 600 || undefined;
    if (s.fontStyle) g.i = s.fontStyle === 'italic' || undefined;
    const d = s.textDecorationLine || s.textDecoration || '';
    if (/underline/.test(d)) g.u = true; if (g.u) { const e = s.textDecorationStyle, k = s.textDecorationThickness, c = s.textDecorationColor; if (/^(double|dotted|dashed|wavy)$/.test(e)) g.us = e; else if (parseFloat(k) >= 2) g.us = 'thick'; if (c && !/^(currentcolor|initial|inherit)$/i.test(c) && hex(c)) g.uc = hex(c); }
    if (s.letterSpacing) { const v = s.letterSpacing === 'normal' ? 0 : pt(s.letterSpacing); g.es = v && v >= -10 && v <= 40 ? Math.round(v * 20) / 20 : undefined; } if (el.classList && el.classList.contains('oc')) g.oc = true; if (n === 'SPAN' && el.classList.contains('np')) g.np = true; if (n === 'S' && el.className === 's2') g.s2 = true; if (n === 'SPAN' && /(^| )bt( |$)/.test(el.className)) g.bt = true; if (n === 'SPAN' && /(^| )so( |$)/.test(el.className)) g.so = true; if (n === 'SPAN' && /(^| )cn( |$)/.test(el.className)) g.cn = true; if (n === 'SPAN' && s.verticalAlign) { const v = pt(s.verticalAlign); g.po = v && Math.abs(v) <= 60 ? v : undefined; } if (n === 'SPAN') { const k = /(?:^| )ec-([a-z0-9]{4,12})(?: |$)/.exec(el.className); if (k) g.ec = k[1]; } if (n === 'SPAN' && /^[lc]$/.test(el.dataset.fa || '')) g.fa = el.dataset.fa;
    if (/line-through/.test(d)) g.s = true;
    const tt = s.textTransform, fv = s.fontVariantCaps || s.fontVariant; if (tt) g.cap = tt === 'uppercase' ? 'may' : g.cap === 'may' ? undefined : g.cap; if (fv && fv !== 'inherit') g.cap = /small-caps/.test(fv) ? 'ver' : g.cap === 'ver' ? undefined : g.cap;
    if (s.fontSize) g.tam = pt(s.fontSize) || g.tam;
    if (s.fontFamily && !/var\(/.test(s.fontFamily)) g.fuente = s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (s.color) g.color = hex(s.color) || g.color;
    if (s.backgroundColor && !BLOQUE.test(n)) g.fondo = hex(s.backgroundColor) || undefined;
    return g;
  }

  function leer(raiz) {
    const out = []; let cur = null, listaId = 0;
    const cierra = () => { if (cur) { limpiaFin(cur); out.push(cur); cur = null; } };
    const limpiaFin = p => { const r = p.runs, u = r[r.length - 1]; if (u && u.x === '\n') r.pop(); };
    const nuevo = c => ({ t: 'p', estilo: c.estilo || 'normal', align: c.align || '', sangria: c.sangria || 0, runs: [], ...(c.lista ? { lista: c.lista } : {}), ...(c.salto ? { salto: true } : {}), ...(c.sec ? { sec: c.sec } : {}), ...(c.clausula ? { clausula: true, cid: c.cid } : {}), ...(c.tc ? { tc: c.tc } : {}), ...(c.nc ? { nc: c.nc, ...(c.nl ? { nl: 1 } : {}) } : {}), ...(c.or ? { or: c.or } : {}), ...Object.fromEntries(ESP.filter(k => c[k] != null).map(k => [k, c[k]])) });
    const pon = (r, c) => { if (!cur) cur = nuevo(c); const u = cur.runs[cur.runs.length - 1]; if (u && r.x != null && u.x != null && mismo(u, r)) u.x += r.x; else cur.runs.push(r); };
    const camina = (n, f, c) => {
      if (n.nodeType === 3) {
        const x = n.data.replace(/[\t\r\n ]+/g, ' ').replace(/\u200b/g, '');
        if (!x || (x === ' ' && !cur)) return;
        if (f.ci) { const l = [...x][0], { ci, ...q } = f; pon({ x: l, ...f }, c); return x.length > l.length ? pon({ x: x.slice(l.length), ...q }, c) : undefined; }
        return pon({ x, ...f }, c);
      }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.nodeName)) return;
      if (n.nodeName === 'BR') return pon({ x: '\n', ...f }, c);
      if (n.classList.contains('tab')) return pon({ x: '\t', ...f }, c); const mt = /mso-tab-count:\s*(\d+)/.exec(n.getAttribute('style') || ''); if (mt) return pon({ x: '\t'.repeat(Math.min(12, mt[1])), ...f }, c);
      if (n.dataset.nota) return pon({ nota: n.dataset.nota, ...(n.dataset.fin ? { fin: 1 } : {}), ...(f.tc ? { tc: f.tc } : {}), ...(f.cm ? { cm: f.cm } : {}) }, c);
      if (n.classList.contains('finales')) return; if (n.dataset.xe != null) { const x = n.dataset.xe.replace(/["\\\s]+/g, ' ').trim().slice(0, 100); if (x) pon({ xe: x, ...(f.tc ? { tc: f.tc } : {}) }, c); return; } if (n.dataset.mk) { if (ID.test(n.dataset.mk)) pon({ mk: n.dataset.mk, ...(f.tc ? { tc: f.tc } : {}) }, c); return; }
      if (n.classList.contains('indice')) { cierra(); out.push({ t: 'p', estilo: 'normal', align: '', sangria: 0, runs: [], indice: /^(a|l|c:[\p{L} ]{1,20})$/u.test(n.dataset.in || '') ? n.dataset.in : true, ...(c.nc ? { nc: c.nc, ...(c.nl ? { nl: 1 } : {}) } : {}), ...(c.or ? { or: c.or } : {}) }); return; }
      if (n.nodeName === 'IMG') { const s = n.getAttribute('src') || ''; if (/^data:image\//.test(s)) pon({ img: s, /* el atributo, no lo que mide en pantalla: en el teléfono las imágenes grandes se ven achicadas */ w: +n.getAttribute('width') || n.width || n.naturalWidth || 200, h: +n.getAttribute('height') || n.height || n.naturalHeight || 150, ...(/^[lr]$/.test(n.dataset.fl || '') ? { fl: n.dataset.fl } : {}), ...(/^-?[\d.]{1,6},-?[\d.]{1,6},[ad]$/.test(n.dataset.li || '') ? { li: n.dataset.li, ...(+n.dataset.zi >= 1 && +n.dataset.zi <= 90 ? { zi: Math.round(+n.dataset.zi) } : {}), ...(/^[a-z0-9]{4,12}$/.test(n.dataset.gr || '') ? { gr: n.dataset.gr } : {}) } : {}), ...((n.getAttribute('alt') || '').trim() ? { alt: n.getAttribute('alt').trim().slice(0, 300) } : {}), ...(n.dataset.fig && n.dataset.fig.length < 2e4 ? { fig: n.dataset.fig } : {}) }, c); return; }
      if (n.nodeName === 'TABLE') {
        cierra();
        const NR = n.rows.length, filas = [...n.rows].map((tr, y) => [...tr.cells].map(td => ({ bloques: leer(td), th: td.nodeName === 'TH', cs: td.colSpan || 1, ...(td.rowSpan > 1 && NR - y > 1 ? { rs: Math.min(td.rowSpan, NR - y) } : {}), ...(/^(middle|bottom)$/.test(td.style.verticalAlign) ? { va: td.style.verticalAlign } : {}), ...(td.dataset.fo && FO.test(td.dataset.fo) ? { fo: td.dataset.fo } : {}), ...(/^[ud]$/.test(td.dataset.tv || '') ? { tv: td.dataset.tv } : {}), ...(/^[udx]$/.test(td.dataset.dg || '') ? { dg: td.dataset.dg } : {}), ...(margC(td.style) ? { mg: margC(td.style) } : {}), ...(pt(td.style.height) > 0 && pt(td.style.height) < 1000 ? { al: pt(td.style.height) } : {}), ...(bordeDe(td.style) ? { bo: bordeDe(td.style) } : {}), ...(hex(td.style.backgroundColor) ? { fondo: hex(td.style.backgroundColor) } : {}) })));
        const cs = [...n.querySelectorAll(':scope > colgroup > col')].map(x => parseFloat(x.style.width) || 0), nc = rejilla(filas).n;
        out.push({ t: 'tabla', borde: !n.classList.contains('sin-borde'), filas, ...(n.classList.contains('cab') ? { cab: true } : {}), ...(n.classList.contains('ap') ? { ap: true } : {}), ...(/^[a-z0-9]{4,12}$/.test(n.dataset.bk || '') ? { bk: n.dataset.bk } : {}), ...(+n.dataset.an >= 10 && +n.dataset.an < 100 ? { an: Math.round(+n.dataset.an) } : {}), ...(+n.dataset.an < 100 && /^[cr]$/.test(n.dataset.pos || '') ? { pos: n.dataset.pos } : {}), ...(/^\{"l":"dev_[\w-]{4,40}","h":"(?:[^"\\<>]|\\["\\]){1,100}","r":"[A-Z]{1,3}\d{1,4}:[A-Z]{1,3}\d{1,4}"\}$/.test(n.dataset.mx || '') ? { mx: n.dataset.mx } : {}), ...(cs.length === nc && cs.every(x => x > 0) ? { cols: cs } : {}), ...(n.dataset.tc ? { tc: n.dataset.tc } : {}), ...((n.dataset.alt || '').trim() ? { alt: n.dataset.alt.trim().slice(0, 300) } : {}), ...(c.nc ? { nc: c.nc, ...(c.nl ? { nl: 1 } : {}) } : {}), ...(c.or ? { or: c.or } : {}) });
        return;
      }
      // Listas pegadas desde Word: vienen como párrafos con la viñeta escrita
      if (n.dataset.ct && n.nodeName === 'SPAN') { const q = ct(n.dataset.ct); if (q) { let y = n; const w = document.createTreeWalker(n, 4), a = w.nextNode(); let g = formato(n, f); const cad = []; for (y = a && a.parentElement; y && y !== n; y = y.parentElement) cad.unshift(y); cad.forEach(z => g = formato(z, g)); const x = n.textContent.replace(/[\t\r\n]+/g, ' ').replace(/\u200b/g, ''); if (x) pon({ x, ...g, ct: q }, c); return; } }
      const mso = /mso-list:\s*l(\d+) level(\d+)/.exec(n.getAttribute('style') || ''); if (/mso-list:\s*ignore/i.test(n.getAttribute('style') || '')) return;
      const g = formato(n, f); if (n.dataset && /^[2-4]$/.test(n.dataset.ci || '')) g.ci = +n.dataset.ci;
      if (!BLOQUE.test(n.nodeName)) return n.childNodes.forEach(k => camina(k, g, c));
      cierra();
      if (n.nodeName === 'HR') { out.push({ t: 'p', estilo: 'normal', align: '', sangria: 0, runs: [], linea: true, ...(c.nc ? { nc: c.nc, ...(c.nl ? { nl: 1 } : {}) } : {}), ...(c.or ? { or: c.or } : {}) }); return; }
      const h = { ...c, salto: false, sec: '' }; if (n.nodeName === 'DIV' && n.classList.contains('cols') && !n.parentElement.closest('.cols,table')) { h.nc = n.dataset.n === '3' ? 3 : 2; h.nl = n.dataset.l ? 1 : 0; } if (n.nodeName === 'DIV' && n.classList.contains('giro') && !n.parentElement.closest('.giro,.cols,table')) h.or = n.dataset.o === 'v' ? 'v' : 'h';
      if (n.nodeName === 'UL' || n.nodeName === 'OL') { h.lista = { tipo: n.nodeName.toLowerCase(), nivel: c.lista ? c.lista.nivel + 1 : 0, id: c.lista && c.lista.tipo === n.nodeName.toLowerCase() ? c.lista.id : ++listaId }; const f = (/(?:^| )n-(x[a-z0-9]{4,10}|1p|ap|[aAiIm]|v[cfedpgs]|u[0-9a-f]{2,5})(?: |$)/.exec(n.className) || [])[1] || (n.nodeName === 'OL' && /^[aAiI]$/.test(n.getAttribute('type') || '') ? n.getAttribute('type') : '') || (c.lista && c.lista.f === 'm' && n.nodeName === 'OL' ? 'm' : ''); if (f) h.lista.f = f; if (n.nodeName === 'OL' && n.start > 1 && n.start < 1000) h.lista.ini = n.start; }
      if (ESTILO[n.nodeName]) h.estilo = ESTILO[n.nodeName];
      const a = n.style.textAlign || n.getAttribute('align'); if (a) h.align = a === 'start' ? 'left' : a;
      espacio(n.style, h); if (n.style.marginLeft) { const v = (pt(n.style.marginLeft) || 0) / 36; h.sangria = Math.max(0, n.nodeName === 'BLOCKQUOTE' ? Math.round(v) : Math.round(v * 20) / 20); }
      else if (n.nodeName === 'BLOCKQUOTE' && /none|0/.test(n.style.border || '')) { h.sangria = (c.sangria || 0) + 1; h.estilo = c.estilo; }
      if (mso) { const v = [...n.querySelectorAll('span')].find(x => /mso-list:\s*ignore/i.test(x.getAttribute('style') || '')); h.lista = { tipo: v && /^\s*[\da-z]{1,4}[.)]/i.test(v.textContent) ? 'ol' : 'ul', nivel: Math.min(8, mso[2] - 1), id: 'w' + mso[1] }; h.sangria = 0; delete h.prim; }
      if (n.classList.contains('salto')) h.salto = true; if (/^[a-z0-9]{4,12}$/.test(n.dataset.bk || '') && /^(P|H[1-6]|LI|BLOCKQUOTE)$/.test(n.nodeName)) h.bk = n.dataset.bk; if (n.dataset.sec && !n.closest('table,li,.cols')) h.sec = sec(n.dataset.sec);
      if (n.classList.contains('clausula')) { h.clausula = true; h.cid = n.dataset.cid; }
      if (/^(P|DIV|H[1-6]|LI|BLOCKQUOTE)$/.test(n.nodeName)) { const q = hex(n.style.backgroundColor), M = /(?:^| )m-(caja|izq|sup|inf|aye)(?: |$)/.exec(n.className); if (q && q !== 'ffffff') h.fondo = q; if (M) { h.marco = M[1]; const s = n.style, x = [s.getPropertyValue('--bs').trim(), parseFloat(s.getPropertyValue('--bw')), hex(s.getPropertyValue('--bc').trim())].join(); if (RE_MT.test(x)) h.mt = x; } if (TABS.test(n.dataset.tabs || '')) h.tabs = n.dataset.tabs; for (const k of ['sig', 'jun', 'bcol']) if (n.classList.contains(k)) h[k] = true; const EP = /(?:^| )ep-([a-z0-9]{4,12})(?: |$)/.exec(n.className); if (EP && /^(P|DIV|LI)$/.test(n.nodeName)) h.ep = EP[1]; if (n.dataset.pm) { const v = pmDe(n.dataset.pm); if (v) h.pm = v; } }
      if (n.dataset.tc) h.tc = n.dataset.tc;
      const antes = out.length;
      if (!/^(UL|OL)$/.test(n.nodeName) && ![...n.children].some(k => BLOQUE.test(k.nodeName))) cur = nuevo(h);
      n.childNodes.forEach(k => camina(k, g, h));
      cierra();
      if (h.salto && out[antes]) out[antes].salto = true; if (h.sec && out[antes] && out[antes].t === 'p') out[antes].sec = h.sec;
    };
    raiz.childNodes.forEach(k => camina(k, {}, {}));
    cierra();
    return out;
  }

  const CL = ['b', 'i', 'u', 's', 'tam', 'fuente', 'color', 'fondo', 'va', 'cap', 'us', 'uc', 'es', 'oc', 'ec', 's2', 'bt', 'so', 'cn', 'np', 'po', 'xe', 'fa', 'tc', 'au', 'fm', 'cm', 'ref', 'link', 'nota', 'fin', 'mk', 'cp', 'rf', 'ci', 'ct'];
  /* Parte con otro encabezado: se guarda solo lo que se entiende */
  const sec = s => { try { const o = JSON.parse(s); if (!o || typeof o !== 'object') return ''; if (o.off === true) return '{"off":true}'; const t = (x, n) => typeof x === 'string' ? x.split('\n').map(q => q.trim()).filter(Boolean).slice(0, n).join('\n').slice(0, 1500) : ''; return JSON.stringify({ e: t(o.e, 6), p: t(o.p, 6), ...(Number.isInteger(o.n) && o.n > 0 && o.n < 10000 ? { n: o.n } : {}), ...(/^[rRd]$/.test(o.f) ? { f: o.f } : {}) }); } catch (e) { return ''; } };
  /* Campo para llenar, escrito siempre igual; '' si no se entiende */
  const ct = s => { try { const o = JSON.parse(s), t = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : ''; if (!/^[a-z0-9]{3,12}$/.test(o.i) || !/^[tlcf]$/.test(o.k) || !t(o.n, 80)) return ''; const p = o.k === 'l' && Array.isArray(o.o) ? o.o.map(x => t(x, 200)).filter(Boolean).slice(0, 100) : []; if (o.k === 'l' && !p.length) return ''; return JSON.stringify({ i: o.i, k: o.k, n: t(o.n, 80), ...(p.length ? { o: p } : {}), ...(o.v ? { v: 1 } : {}), ...(o.u ? { u: 1 } : {}) }); } catch (e) { return ''; } };
  /* Con qué se reemplaza una letra que el aparato no tiene: que al menos sea de la misma familia */
  const pila = f => /^(arial|verdana)$/i.test(f) ? '' : /courier|consol|mono|typewriter/i.test(f) ? ',monospace' : /sans|calibri|carlito|segoe|tahoma|trebuchet|corbel|candara|franklin|century gothic|aptos|helvet|roboto|lato|montserrat|myriad|univers|futura|tw cen|gothic|avenir|poppins|^inter$|bahnschrift|euphemia|arial|gill|lucida|optima|impact|raleway|oswald|nunito|ubuntu|dm |work /i.test(f) ? ',Arial,sans-serif' : '';
  /* Fórmula de una celda; orden de una imagen libre; márgenes de una celda, en puntos */
  const FO = /^(?:[pcMm]?[si]|=[A-Z0-9().,;:+\-*\/^%]{0,150})$/, zDe = (li, z) => z ? (/d$/.test(li) ? z - 100 : z + 2) : '', margC = s => { const l = ['Top', 'Right', 'Bottom', 'Left'].map(k => pt(s['padding' + k])); return l.every(x => x != null && x >= 0 && x <= 200) ? l.join() : ''; };
  /* Borde de un lado de la celda, desde el estilo y de vuelta */
  const TRZ = { solid: 's', double: 'd', dotted: 't', dashed: 'k' }, ZRT = { s: 'solid', d: 'double', t: 'dotted', k: 'dashed' }, LB = ['Top', 'Right', 'Bottom', 'Left'], BO = /^(|n|[sdtk]\d{1,2}(\.\d{1,2})?-[0-9a-f]{6})$/;
  const bordeDe = s => { const o = LB.map(k => { const e = s[`border${k}Style`], w = /^([\d.]+)(pt|px)$/.exec(s[`border${k}Width`] || ''), c = hex(s[`border${k}Color`]); if (/^(hidden|none)$/.test(e) && e === 'hidden') return 'n'; if (!TRZ[e] || !w) return ''; const a = Math.min(12, Math.max(.25, Math.round(w[1] * (w[2] === 'px' ? .75 : 1) * 4) / 4)); return TRZ[e] + a + '-' + (c || '000000'); }); return o.some(Boolean) ? o.join() : ''; };
  const bordeCss = b => b.split(',').map((x, i) => { if (!BO.test(x) || !x) return ''; if (x === 'n') return `border-${LB[i].toLowerCase()}:hidden`; const q = /^(.)([\d.]+)-(.+)$/.exec(x); return `border-${LB[i].toLowerCase()}:${q[2]}pt ${ZRT[q[1]]} #${q[3]}`; }).filter(Boolean).join(';');
  const mismo = (a, b) => CL.every(k => (a[k] || '') === (b[k] || ''));
  const textoB = b => b.t === 'p' ? b.runs.map(r => r.x || (r.img ? '\ufffc' : r.nota ? ` [Nota: ${r.nota}]` : '')).join('') : b.filas.map(f => f.map(c => c.bloques.map(textoB).join('\n')).join('\t')).join('\n');
  const texto = bs => bs.map(textoB).join('\n');

  function htmlRun(r) {
    if (r.img) return `<img src="${esc(r.img)}" width="${Math.round(r.w)}" height="${Math.round(r.h)}"${r.alt ? ` alt="${esc(r.alt)}"` : ''}${r.li ? ` data-li="${r.li}" style="left:${r.li.split(',')[0]}pt;top:${r.li.split(',')[1]}pt${r.zi ? `;z-index:${zDe(r.li, r.zi)}` : ''}"${r.zi ? ` data-zi="${r.zi}"` : ''}${r.gr ? ` data-gr="${r.gr}"` : ''}` : ''}${r.fl ? ` data-fl="${r.fl}"` : ''}${r.fig ? ` data-fig="${esc(r.fig)}"` : ''}>`;
    if (r.nota) { let h = `<sup class="nota" data-nota="${esc(r.nota)}"${r.fin ? ' data-fin="1"' : ''} contenteditable="false"></sup>`; if (r.cm) h = `<span class="cm" data-cm="${esc(r.cm)}">${h}</span>`; return r.tc ? `<${r.tc}>${h}</${r.tc}>` : h; }
    if (r.xe) { const h = `<a data-xe="${esc(r.xe)}" contenteditable="false"></a>`; return r.tc ? `<${r.tc}>${h}</${r.tc}>` : h; }
    if (r.mk) { const h = `<a data-mk="${esc(r.mk)}" contenteditable="false"></a>`; return r.tc ? `<${r.tc}>${h}</${r.tc}>` : h; }
    let h = esc(r.x).replace(/\n/g, '<br>').replace(/ {2}/g, ' &nbsp;').replace(/\t/g, '<span class="tab" contenteditable="false">\t</span>');
    const s = [];
    if (r.tam) s.push(`font-size:${r.tam}pt`); if (r.fuente) s.push(`font-family:'${r.fuente.replace(/[^\w \-áéíóúñ]/gi, '')}'${pila(r.fuente)}`);
    if (r.color) s.push('color:#' + r.color); if (r.fondo) s.push('background-color:#' + r.fondo); if (r.es) s.push(`letter-spacing:${r.es}pt`); if (r.po) s.push(`vertical-align:${r.po}pt`); if (r.cap) s.push(r.cap === 'may' ? 'text-transform:uppercase' : 'font-variant:small-caps');
    if (r.va) h = `<${r.va}>${h}</${r.va}>`; if (r.s2) h = `<s class="s2">${h}</s>`; else if (r.s) h = `<s>${h}</s>`; if (r.u) { const q = [r.us && r.us !== 'thick' ? 'text-decoration-style:' + r.us : '', r.uc ? 'text-decoration-color:#' + r.uc : '', r.us === 'thick' ? 'text-decoration-thickness:2px' : ''].filter(Boolean).join(';'); h = `<u${q ? ` style="${q}"` : ''}>${h}</u>`; } if (r.i) h = `<i>${h}</i>`; if (r.b) h = `<b>${h}</b>`;
    if (s.length) h = `<span style="${s.join(';')}">${h}</span>`; if (r.so) h = `<span class="so">${h}</span>`; if (r.cn) h = `<span class="cn">${h}</span>`; if (r.bt) h = `<span class="bt">${h}</span>`; if (r.ec) h = `<span class="ec-${r.ec}">${h}</span>`;
    if (r.fa) h = `<span data-fa="${r.fa}" contenteditable="false">${h}</span>`; if (r.oc) h = `<span class="oc">${h}</span>`; if (r.np) h = `<span class="np" spellcheck="false">${h}</span>`;
    if (r.ct) h = `<span class="ct" data-ct="${esc(r.ct)}" contenteditable="false">${h}</span>`;
    if (r.ci) h = `<span data-ci="${r.ci}">${h}</span>`;
    if (r.fm && !r.tc) h = `<span class="fm" data-fm="${esc(r.fm)}">${h}</span>`;
    if (r.link) h = `<a href="${esc(r.link)}">${h}</a>`;
    if (r.ref) h = `<span class="ref" data-ref="${esc(r.ref)}">${h}</span>`;
    if (r.cp) h = `<span data-cp="${esc(r.cp)}">${h}</span>`; if (r.rf) h = `<span data-rf="${esc(r.rf)}">${h}</span>`;
    if (r.cm) h = `<span class="cm" data-cm="${esc(r.cm)}">${h}</span>`;
    if (r.tc) { const a = r.au ? ` data-au="${esc(r.au)}" title="${esc(r.au)}"` : ''; h = r.tc === 'ins' ? `<ins${a}>${h}</ins>` : `<del${a}>${h}</del>`; }
    return h;
  }
  const nid = () => 'c' + Math.random().toString(36).slice(2, 9);
  function htmlP(b, tag) {
    const st = []; if (b.align) st.push('text-align:' + b.align); if (b.sangria) st.push(`margin-left:${+(b.sangria * 48).toFixed(1)}px`);
    if (b.il) st.push('--il:' + b.il); if (b.an != null) st.push(`margin-top:${b.an}pt`); if (b.de != null) st.push(`margin-bottom:${b.de}pt`); if (b.prim) st.push(`text-indent:${b.prim}pt`); if (b.dr) st.push(`margin-right:${b.dr}pt`); if (b.fondo) st.push('background-color:#' + b.fondo); if (b.marco && b.mt) { const [s, w, c] = b.mt.split(','); st.push(`--bs:${s}`, `--bw:${w}pt`, `--bc:#${c}`); }
    let runs = b.runs, cl = [], pre = '';
    // la etiqueta se busca en el texto vigente (sin lo eliminado)
    const vig = b.tc === 'del' ? runs : runs.filter(r => r.tc !== 'del'), m = b.estilo === 'normal' && !b.lista && RE_CL.exec(vig.map(r => r.x || '').join(''));
    if (m) {
      cl.push('clausula');
      const k = runs.indexOf(vig[0]), r = vig[0];
      if (r.x && r.x.length >= m[0].length) { // etiqueta entera en un solo tramo
        const t = `<b class="cl-n">${m[1]}</b>`;
        pre = runs.slice(0, k).map(htmlRun).join('') + (r.tc ? `<${r.tc}>${t}</${r.tc}>` : t);
        runs = [...(r.x.length > m[0].length ? [{ ...r, x: r.x.slice(m[0].length) }] : []), ...runs.slice(k + 1)];
      }
    } else if (b.clausula) cl.push('clausula');
    if (b.salto) cl.push('salto'); if (b.sig) cl.push('sig'); if (b.jun) cl.push('jun'); if (b.bcol) cl.push('bcol'); if (b.marco) cl.push('m-' + b.marco); if (b.ep) cl.push('ep-' + b.ep);
    const at = (cl.length ? ` class="${cl.join(' ')}"` : '') + (cl.includes('clausula') ? ` data-cid="${b.cid || nid()}"` : '') + (st.length ? ` style="${st.join(';')}"` : '') + (b.tabs ? ` data-tabs="${b.tabs}"` : '') + (b.bk ? ` data-bk="${b.bk}" contenteditable="false"` : '') + (b.sec ? ` data-sec="${esc(b.sec)}"` : '') + (b.tc ? ` data-tc="${b.tc}"` : b.pm ? ` data-pm="${esc(b.pm)}"` : '');
    // une ins/del contiguos en un solo cambio
    const cuerpo = (pre + runs.map(htmlRun).join('')).replace(/<\/ins><ins>|<\/del><del>/g, '');
    return `<${tag}${at}>${cuerpo || '<br>'}</${tag}>`;
  }
  const TAG = { normal: 'p', h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h5', h6: 'h6', cita: 'blockquote' };
  function html(bs) {
    let h = ''; const pila = [];
    const baja = n => { while (pila.length > n) h += `</${pila.pop().tipo}>`; };
    let nc = 0, nl = 0, or = ''; for (const b of bs) {
      if ((b.or || '') !== or) { baja(0); if (nc) h += '</div>'; nc = 0; if (or) h += '</div>'; or = b.or || ''; if (or) h += `<div class="giro" data-o="${or}">`; }
      if ((b.nc || 0) !== nc || nc && (b.nl || 0) !== nl) { baja(0); if (nc) h += '</div>'; nc = b.nc || 0; nl = b.nl || 0; if (nc) h += `<div class="cols" data-n="${nc}"${nl ? ' data-l="1"' : ''}>`; }
      if (b.t === 'p' && b.lista) {
        const L = b.lista;
        if (pila.length && pila.length > L.nivel && (pila[L.nivel].tipo !== L.tipo || pila[L.nivel].id !== L.id)) baja(L.nivel);
        baja(L.nivel + 1); while (pila.length <= L.nivel) { h += `<${L.tipo}${L.f ? ` class="n-${L.f}"` : ''}${L.ini > 1 ? ` start="${+L.ini}" style="--ini:${L.ini - 1}"` : ''}>`; pila.push(L); }
        h += htmlP(b, 'li'); continue;
      }
      baja(0);
      if (b.t === 'p') h += b.indice ? `<div class="indice"${b.indice === true ? '' : ` data-in="${esc(b.indice)}"`} contenteditable="false"></div>` : b.linea ? '<hr>' : htmlP(b, TAG[b.estilo] || 'p');
      else h += `<table${b.borde && !b.cab && !b.ap ? '' : ` class="${[b.borde ? '' : 'sin-borde', b.cab ? 'cab' : '', b.ap ? 'ap' : ''].filter(Boolean).join(' ')}"`}${b.mx ? ` data-mx="${esc(b.mx)}"` : ''}${b.alt ? ` data-alt="${esc(b.alt)}"` : ''}${b.tc ? ` data-tc="${b.tc}"` : ''}${b.bk ? ` data-bk="${b.bk}" contenteditable="false"` : ''}${b.an ? ` data-an="${b.an}"${b.pos ? ` data-pos="${b.pos}"` : ''} style="width:${b.an}%"` : ''}>${b.cols ? `<colgroup>${b.cols.map(x => `<col style="width:${x}%">`).join('')}</colgroup>` : ''}<tbody>` + b.filas.map(f => '<tr>' + f.map(c => { const t = c.th ? 'th' : 'td'; return `<${t}${c.cs > 1 ? ` colspan="${c.cs}"` : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${c.fo ? ` data-fo="${c.fo}"` : ''}${c.tv ? ` data-tv="${c.tv}"` : ''}${c.dg ? ` data-dg="${c.dg}"` : ''}${c.fondo || c.va || c.al || c.bo || c.mg ? ` style="${[c.mg ? 'padding:' + c.mg.split(',').map(x => x + 'pt').join(' ') : '', c.bo ? bordeCss(c.bo) : '', c.al ? `height:${c.al}pt` : '', c.fondo ? 'background-color:#' + c.fondo : '', c.va ? 'vertical-align:' + c.va : ''].filter(Boolean).join(';')}"` : ''}>${html(c.bloques) || '<p><br></p>'}</${t}>`; }).join('') + '</tr>').join('') + '</tbody></table>';
    }
    baja(0); return h + (nc ? '</div>' : '') + (or ? '</div>' : '');
  }
  const deHTML = h => { const d = new DOMParser().parseFromString(h, 'text/html'); return leer(d.body); };
  // Pasar por el modelo elimina scripts, manejadores y enlaces remotos
  const limpiar = h => html(deHTML(h));

  /* vista 'aceptada' o 'rechazada' de bloques con cambios marcados */
  function resolver(bs, aceptar) {
    const quita = aceptar ? 'del' : 'ins', out = [];
    for (const b of bs) {
      if (b.tc === quita) continue;
      let c = { ...b }; delete c.tc; if (c.pm) { if (!aceptar) c = ponP(c, c.pm); delete c.pm; }
      if (b.t === 'p') { c.runs = []; for (const r of b.runs) { if (r.tc === quita) continue; const q = { ...r }; delete q.tc; if (q.fm) { if (!aceptar && q.x != null) { for (const k in FK) delete q[k]; Object.assign(q, JSON.parse(q.fm)); } delete q.fm; } const u = c.runs[c.runs.length - 1]; if (u && u.x != null && q.x != null && mismo(u, q)) u.x += q.x; else c.runs.push(q); } }
      else c.filas = b.filas.map(f => f.map(x => ({ ...x, bloques: resolver(x.bloques, aceptar) })));
      out.push(c);
    }
    return out;
  }
  return { partesZ: x => { const p = x.split('||').map(q => q.trim()); return p.length > 3 ? [p[0], p[1], p.slice(2).join(' ')] : [p[0], p[1] || '', p[2] || '']; }, FO, zDe, vinDe, pila, ct, sec, leer, html, deHTML, limpiar, texto, textoB, resolver, ordinal, masc, RE_CL, esc, nid, mismo, formato, pinta, pintaP, ponP, pmDe, rejilla, htmlRun, pt, enlace, ID, TABS, VIN };
})();
if (typeof module !== 'undefined') module.exports = Modelo;
