/* ---------- más como Word: hojas que parten el texto, numeración, estilos y autocorrección ----------
   Se inserta dentro de app.js. */

/* Hojas: una columna de "flotantes" al lado del texto reserva los márgenes entre página y página, y el navegador
   acomoda las líneas alrededor. Así un párrafo se parte entre hojas sin tocar el documento. */
function hojas() {
  let st = $('#saltos'), capa = $('#capa'), cor = $('#cortes'), fr = $('#frente');
  if (!st) { st = document.createElement('style'); st.id = 'saltos'; document.head.append(st); [capa, cor, fr] = ['capa', 'cortes', 'frente'].map(i => { const d = document.createElement('div'); d.id = i; d.setAttribute('aria-hidden', 'true'); return d; }); $('#hoja').prepend(capa); ed.before(cor); $('#hoja').append(fr); }
  if (movil) { st.textContent = ''; capa.innerHTML = cor.innerHTML = fr.innerHTML = ''; hojas.n = 0; $('#hoja').style.minHeight = ''; return; }
  const a = doc.aj, [w, h] = Docx.medidas(a).map(x => x * 96), m = a.margen * 96, G = 18, paso = h + G, util = h - 2 * m, mesa = $('#mesa'), sc = mesa.scrollTop, nota = $('#notas'), B = [...ed.children, ...(nota.firstChild ? [nota] : [])];
  const ini = p => p * paso + m, fin = p => p * paso + h - m, pag = y => Math.max(0, Math.floor(y / paso)), reglas = [], libres = new Set(), cruces = new Map();
  const floats = n => cor.innerHTML = Array.from({ length: n }, (_, i) => `<i style="height:${util}px"></i><b style="height:${2 * m + G}px${libres.has(i) ? ';width:0' : ''}"></b>`).join('');
  const pone = () => st.textContent = `@media screen{${reglas.join('')}}`;
  st.textContent = ''; cor.innerHTML = ''; let N = Math.ceil(ed.offsetHeight * 1.4 / util) + ed.querySelectorAll('.salto').length + B.length / 20 + 4 | 0; floats(N);
  const k = $('#hoja').getBoundingClientRect().width / w, Y0 = () => $('#hoja').getBoundingClientRect().top, sel = e => e === nota ? '#notas' : `#editor>:nth-child(${B.indexOf(e) + 1})`;
  const caja = (e, y0) => { const r = e.getBoundingClientRect(); return [(r.top - y0) / k, (r.bottom - y0) / k]; };
  // primera y última línea reales; la caja de un párrafo puede empezar en el margen aunque su texto ya esté en la otra hoja
  const lineas = (e, y0) => { if (e.nodeName === 'TABLE') { const c = caja(e, y0); return [c[0], c[1]]; } const r = document.createRange(); r.selectNodeContents(e); const l = [...r.getClientRects()].filter(q => q.height); return l.length ? [(l[0].top - y0) / k, (l[l.length - 1].bottom - y0) / k] : caja(e, y0); };
  const hechos = new Map(); let y0 = Y0(), vueltas = 0;
  for (let i = 0; i < B.length && vueltas < 600; i++) {
    const e = B[i], pb = i ? Math.max(m, caja(B[i - 1], y0)[1]) : m, regla = v => { hechos.set(e, (hechos.get(e) || 0) + 1); reglas.push(`${sel(e)}{margin-top:${v.toFixed(1)}px!important}`); pone(); y0 = Y0(); vueltas++; };
    if (e.classList.contains('salto') && i) { const meta = ini(pag(lineas(B[i - 1], y0)[1] - 1) + 1); if (caja(e, y0)[0] < meta - 1 && !hechos.has(e)) regla(meta - pb); }
    else if (/^H[1-3]$/.test(e.nodeName) && B[i + 1] && !hechos.has(e)) {
      const l = lineas(e, y0), p = pag(l[0]), s = B[i + 1], q = s.nodeName === 'TABLE' ? (() => { const c = caja(s, y0), f = s.rows[0] ? s.rows[0].getBoundingClientRect().height / k : 0; return l[1] + 8 + f > fin(p) ? p + 1 : c[0] < l[1] ? p : p; })() : pag(lineas(s, y0)[0]);
      if (q > p && l[0] > ini(p) + 30) { regla(ini(p + 1) - pb); if (i) i -= 2; if (i < -1) i = -1; continue; }
    } else if (e.nodeName === 'TABLE' && !hechos.has(e)) {
      const F = [...e.rows].map(r => r.getBoundingClientRect().height / k), alto = F.reduce((x, y) => x + y, 0); let y = pb + (i ? 10.7 : 0), p = pag(y); if (y >= fin(p)) { p++; y = ini(p); }
      if (y + alto <= fin(p) + 1) continue; hechos.set(e, 1);
      if (y + (F[0] || 0) > fin(p) && y > ini(p) + 12) { p++; reglas.push(`${sel(e)}{margin-top:${(ini(p) - pb).toFixed(1)}px!important}`); y = ini(p); }
      F.forEach((f, j) => { if (y + f > fin(p) + 1 && y > ini(p) + 12) { libres.add(p); cruces.set(p, [y, !e.classList.contains('sin-borde')]); const x = ini(p + 1) - y; reglas.push(`${sel(e)}>tbody>tr:nth-child(${j + 1})>*{padding-top:${(x + 5.3).toFixed(1)}px!important}`); y += x; p++; } y += f; while (y > fin(p) + 1) { libres.add(p); p++; } });
      floats(N); pone(); y0 = Y0(); vueltas++;
    }
  }
  const u = B[B.length - 1], n = hojas.n = u ? pag(lineas(u, y0)[1] - 1) + 1 : 1; floats(n - 1);
  $('#hoja').style.minHeight = n * paso - G + 'px';
  const pie = i => a.sinPrim && !i ? '' : `<div class="pe" style="bottom:${m / 2 - 8}px">${esc(a.pie)}${a.numerar ? `<span>Página ${i + 1} de ${n}</span>` : ''}</div>`, cab = i => a.sinPrim && !i ? '' : `<div class="pe" style="top:${m / 2 - 8}px">${esc(a.encabezado)}</div>`;
  capa.innerHTML = Array.from({ length: n }, (_, i) => `<div class="pag" style="top:${i * paso}px;height:${h}px">${a.borde ? '<div class="orl"></div>' : ''}${a.marca ? `<div class="agua">${esc(a.marca)}</div>` : ''}${cab(i)}${pie(i)}</div>`).join('');
  // donde una tabla cruza de hoja, los márgenes se pintan por encima para tapar sus bordes
  fr.innerHTML = [...cruces].filter(([i]) => i < n - 1).map(([i, [y, bd]]) => `<div style="top:${y + 1}px;height:${i * paso + h - y - 1}px">${bd ? '<u class="s"></u>' : ''}${pie(i)}</div><div class="g" style="top:${i * paso + h}px;height:${G}px"></div><div style="top:${(i + 1) * paso}px;height:${m}px">${cab(i + 1)}${bd ? '<u></u>' : ''}</div>`).join('');
  mesa.scrollTop = sc;
}

/* Numeración de listas */
const NUMS = [['', '1. 2. 3.'], ['1p', '1) 2) 3)'], ['a', 'a. b. c.'], ['ap', 'a) b) c)'], ['A', 'A. B. C.'], ['i', 'i. ii. iii.'], ['I', 'I. II. III.'], ['m', '1. 1.1. 1.1.1.']];
const listaAct = () => { const n = rango && nodoIni(), e = n && (n.nodeType === 1 ? n : n.parentElement).closest('ol,ul'); return e && ed.contains(e) ? e : null; };
const sigDe = o => { let n = 0; for (const x of ed.querySelectorAll('ol')) { if (x === o) break; if (x.parentElement.closest('ol,ul') || x.contains(o)) continue; n = (x.start || 1) - 1 + [...x.children].filter(k => k.nodeName === 'LI').length; } return n + 1; };
function numeracion() {
  restaura(); const g = rango, o = listaAct(), act = o && (/(?:^| )n-(\w+)/.exec(o.className) || [])[1] || '';
  const c = panel('Numeración', '<div class="nums">' + NUMS.map(([k, t]) => `<button class="sec${o && o.nodeName === 'OL' && k === act ? ' on' : ''}" data-n="${k}">${t.split(' ').join('<br>')}</button>`).join('') + '</div>' + campo('ni', 'Empezar en', o && o.nodeName === 'OL' ? o.start : 1, 'type="number" min="1" max="999" inputmode="numeric"') + '<button class="sec" data-v="sig">Seguir la numeración anterior</button><button class="ppal" style="margin-top:12px">Aplicar</button><p class="nota" style="margin-top:10px">Para bajar de nivel usá → Sangría. Con 1.1 se numera cada nivel.</p>'); let f = act;
  c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { f = b.dataset.n; c.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); });
  c.querySelector('[data-v=sig]').onclick = () => { $('#ni').value = sigDe(o); };
  c.querySelector('.ppal').onclick = () => { const i = Math.min(999, Math.max(1, parseInt(val('ni'), 10) || 1)); cerrar(); rango = g; restaura(true); if (!o || o.nodeName !== 'OL') cmd('insertOrderedList'); const l = o && o.isConnected && o.nodeName === 'OL' ? o : listaAct(); if (!l) return; opera(() => { l.className = f ? 'n-' + f : ''; if (!f) l.removeAttribute('class'); if (i > 1) { l.start = i; l.style.setProperty('--ini', i - 1); } else { l.removeAttribute('start'); l.removeAttribute('style'); } }); };
}

/* Estilos del documento */
function estilos(k = 'h1') {
  const N = { h1: 'Título', h2: 'Subtítulo', h3: 'Título 3' }, e = Docx.estilo(doc.aj, k), fs = FUENTES.includes(e.fuente) || !e.fuente ? FUENTES : [e.fuente, ...FUENTES];
  const c = panel('Estilos', '<div class="pest">' + Object.entries(N).map(([x, n]) => `<button class="sec${x === k ? ' on' : ''}" data-k="${x}">${n}</button>`).join('') + '</div><p class="res" id="ev">Texto de muestra</p><div class="dos">' + lista('ef', 'Fuente', [['', 'La del documento'], ...fs.map(x => [esc(x), esc(x)])], e.fuente || '') + campo('es', 'Tamaño', e.tam, 'type="number" min="8" max="48" step="0.5"') + lista('ea', 'Alineación', [['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha'], ['justify', 'Justificado']], e.align || 'left') + `<label class="c">Color<input type="color" id="ec" value="#${e.color || '000000'}"></label>` + campo('ean', 'Espacio antes (pt)', e.an, 'type="number" min="0" max="72"') + campo('ede', 'Espacio después (pt)', e.de, 'type="number" min="0" max="72"') + `</div><label class="k"><input type="checkbox" id="eb"${e.b ? ' checked' : ''}>Negrita</label><label class="k"><input type="checkbox" id="ei"${e.i ? ' checked' : ''}>Cursiva</label><label class="k"><input type="checkbox" id="em"${e.may ? ' checked' : ''}>Todo en mayúsculas</label><button class="ppal">Aplicar a todo el documento</button><button class="sec" data-v="o">Volver al original</button>`);
  const lee = () => { const n = (i, m, M, d) => { const x = parseFloat(val(i)); return x >= m && x <= M ? x : d; }, o = { tam: n('es', 8, 48, e.tam), align: val('ea') === 'left' ? '' : val('ea'), b: $('#eb').checked, i: $('#ei').checked, may: $('#em').checked, an: n('ean', 0, 72, e.an), de: n('ede', 0, 72, e.de) }; if (val('ef')) o.fuente = val('ef'); if ($('#ec').value !== '#000000') o.color = $('#ec').value.slice(1); return o; };
  const ver = () => { const o = lee(), v = $('#ev').style; v.cssText = `font:${o.i ? 'italic ' : ''}${o.b ? 700 : 400} ${o.tam}pt '${(o.fuente || doc.aj.fuente).replace(/'/g, '')}',serif;color:#${o.color || '000'};text-align:${o.align || 'left'};text-transform:${o.may ? 'uppercase' : 'none'};background:#fff;border:1px solid var(--li)`; }; ver(); c.oninput = ver;
  const pon = o => { doc.aj = { ...doc.aj, est: { ...(doc.aj.est || {}), [k]: o } }; if (!o) delete doc.aj.est[k]; aplica(); pinta(); marca(); };
  c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { c.oninput = null; estilos(b.dataset.k); }); c.querySelector('.ppal').onclick = () => { const o = lee(); c.oninput = null; cerrar(); pon(o); avisa('Estilo cambiado'); }; c.querySelector('[data-v=o]').onclick = () => { c.oninput = null; pon(null); estilos(k); };
}

/* Autocorrección al escribir. Deshacer quita solo la corrección. No toca el apóstrofo: en varias lenguas es una letra. */
let auto = { com: true, may: true, l: [] };
const ABR = /(?:^|[\s(«“])(?:art|arts|inc|incs|núm|nums?|no|nos|pág|págs|p|pp|lic|licda|dr|dra|sr|sra|srta|ing|msc|etc|ej|vs|cía|ltda|exp|res|tel|av|avda|cf|fs?|ss|aprox|máx|mín|vol|cap|ed|[a-z]|s\.a|s\.r\.l|ee\.uu)\.$/i;
function autocorrige(e) {
  if (e.inputType !== 'insertText' || !e.data || e.isComposing) return; const s = getSelection(), t = s.anchorNode, i = s.anchorOffset; if (!s.isCollapsed || !t || t.nodeType !== 3) return; const d = e.data[e.data.length - 1], b = bloqueDe(t); if (!b || !i) return;
  const r = document.createRange(); r.selectNodeContents(b); r.setEnd(t, i); const x = r.toString().replace(/\u200b/g, '').replace(/\u00a0/g, ' '), cam = (n, y) => { if (i < n) return; foto(); t.replaceData(i - n, n, y); s.collapse(t, i - n + y.length); rango = s.getRangeAt(0).cloneRange(); foto(); marca(); };
  if (auto.com && d === '"') return cam(1, /(^|[\s([{«“¿¡–—-])"$/.test(x) ? '“' : '”');
  if (auto.com && /[^-]--$/.test(x)) return cam(2, '–'); if (auto.com && /[^.]\.\.\.$/.test(x)) return cam(3, '…');
  if (auto.l.length && /^[\s\u00a0.,;:)]$/.test(d)) { const m = /([\p{L}\p{N}]+).$/u.exec(x), q = m && auto.l.find(z => z[0] === m[1]) || m && auto.l.find(z => z[0].toLowerCase() === m[1].toLowerCase()); if (q) return cam(m[1].length + 1, q[1] + d); }
  if (auto.may && /\p{Ll}/u.test(d)) { const a = x.slice(0, -1); if (!a.trim() || /[.!?]\s+$/.test(a) && !/\.\.\.\s+$/.test(a) && !ABR.test(a.trimEnd()) && !/\d\.\s+$/.test(a)) { const y = d.toLocaleUpperCase('es'); if (y !== d) cam(1, y); } }
}
ed.addEventListener('input', autocorrige);
function autocorreccion() {
  const c = panel('Autocorrección', `<label class="k"><input type="checkbox" id="ac"${auto.com ? ' checked' : ''}>Comillas “ ”, guion – y puntos …</label><label class="k"><input type="checkbox" id="ay"${auto.may ? ' checked' : ''}>Mayúscula al empezar una oración</label><h3>Mis abreviaturas</h3><p class="nota">Escribís la abreviatura y un espacio, y sale el texto completo. Por ejemplo: cpc → Código Procesal Civil.</p><div class="dos">${campo('aa', 'Abreviatura', '', 'autocapitalize="off" autocorrect="off" maxlength="20"')}${campo('at2', 'Texto completo', '')}</div><button class="ppal">Agregar</button><div style="margin-top:12px">${auto.l.map((x, i) => `<div class="fila"><span><b>${esc(x[0])}</b> → ${esc(x[1])}</span><button class="x" data-q="${i}" aria-label="Quitar ${esc(x[0])}">✕</button></div>`).join('')}</div>`);
  $('#ac').onchange = $('#ay').onchange = () => { auto.com = $('#ac').checked; auto.may = $('#ay').checked; conf(); };
  c.querySelector('.ppal').onclick = () => { const k = val('aa'), t = val('at2'); if (!/^[\p{L}\p{N}]+$/u.test(k)) return avisa('La abreviatura lleva solo letras y números, sin espacios'); if (!t) return avisa('Falta el texto completo'); auto.l = [...auto.l.filter(x => x[0] !== k), [k, t]].sort((a, b) => a[0].localeCompare(b[0], 'es')); conf(); autocorreccion(); };
  c.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { auto.l.splice(b.dataset.q, 1); conf(); autocorreccion(); });
}

/* Palabras seleccionadas en la barra de estado, como en Word */
let tCu; document.addEventListener('selectionchange', () => { clearTimeout(tCu); tCu = setTimeout(() => { const s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode) && !s.isCollapsed) { const n = (s.toString().match(/[\p{L}\p{N}]+/gu) || []).length; $('#cuenta').textContent = `✓ ${n} de ${pinta.p} palabras`; pinta.sel = true; } else if (pinta.sel) { pinta.sel = false; $('#cuenta').textContent = pinta.t; } }, 150); });

Object.assign(A, { numeracion, estilos: () => estilos(), autocorreccion,
  pegarTexto: async () => { const g = rango; let t; try { t = await navigator.clipboard.readText(); } catch (e) { return avisa('El teléfono no dio permiso. Mantené presionado el texto y elegí Pegar.'); } if (!t) return avisa('No hay texto copiado'); rango = g; restaura(true); inserta(t.split(/\r?\n/).length > 1 ? t.split(/\r?\n/).map(x => `<p>${esc(x) || '<br>'}</p>`).join('') : esc(t)); },
  filaArriba: () => enTabla(c => { const f = c.parentNode, n = f.cloneNode(true); n.querySelectorAll('td,th').forEach(x => x.innerHTML = '<p><br></p>'); f.before(n); }),
  colIzq: () => enTabla(c => { const i = c.cellIndex, t = c.closest('table'); [...t.rows].forEach(r => { const n = document.createElement('td'); n.innerHTML = '<p><br></p>'; r.cells[i] ? r.cells[i].before(n) : r.append(n); }); t.querySelectorAll(':scope > colgroup').forEach(x => x.remove()); }) });
