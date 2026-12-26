/* ---------- formato como en Word: fuente, párrafo, listas automáticas y tabulador ----------
   Se inserta dentro de app.js. */
const FUENTES = ['Times New Roman', 'Arial', 'Calibri', 'Cambria', 'Garamond', 'Georgia', 'Book Antiqua', 'Courier New', 'Verdana'];
const esBloque = n => /^(P|H[1-6]|LI|BLOCKQUOTE)$/.test(n.nodeName);
const bloqueDe = n => { while (n && n !== ed && !esBloque(n)) n = n.parentNode; return n && n !== ed ? n : null; };
/* Nodo donde está el cursor; a veces el navegador lo deja en el borde del documento */
const nodoIni = () => { let n = rango.startContainer; if (n === ed) { n = ed.childNodes[Math.min(rango.startOffset, ed.childNodes.length - 1)] || ed; while (n.nodeType === 1 && !esBloque(n) && n.firstElementChild) n = n.firstElementChild; } return n; };
/* Párrafos que toca la selección (o el del cursor) */
function bloquesSel() {
  if (!rango) return []; const l = [...ed.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote')].filter(b => ![...b.children].some(k => /^(P|H[1-6]|BLOCKQUOTE)$/.test(k.nodeName)));
  const u = bloqueDe(nodoIni()); if (rango.collapsed) return u ? [u] : [];
  return l.filter(b => { if (!rango.intersectsNode(b)) return false; if (b === u) return true; const r = document.createRange(); r.selectNodeContents(b); return rango.compareBoundaryPoints(Range.START_TO_END, r) > 0 && rango.compareBoundaryPoints(Range.END_TO_START, r) < 0 || !b.textContent; });
}
/* Cambia párrafos sin perder la selección */
const enParrafos = f => { restaura(); const l = bloquesSel(); if (l.length) opera(() => l.forEach(f)); pintaEstado(); };
/* Fuente o tamaño: a la selección, o a lo que se escriba después si no hay selección */
function letra(prop, v) {
  anota('l', prop, v); restaura();
  if (rango.collapsed) {
    opera(() => { const x = document.createElement('span'), t = document.createTextNode('\u200b'); x.style[prop] = v; x.append(t); rango.insertNode(x); rango = document.createRange(); rango.setStart(t, 1); rango.collapse(true); restaura(true); });
    return pintaEstado();
  }
  opera(() => {
    document.execCommand('styleWithCSS', false, false); ejecutaB('fontSize', 7); const s = getSelection(), n = [];
    ed.querySelectorAll('font[size="7"]').forEach(f => { const p = document.createElement('span'); p.style[prop] = v; p.append(...f.childNodes); if (f.face) p.style.fontFamily = prop === 'fontFamily' ? v : f.face; if (f.color) p.style.color = f.color; p.querySelectorAll('[style]').forEach(x => x.style[prop] = ''); p.querySelectorAll('font').forEach(x => x.removeAttribute(prop === 'fontFamily' ? 'face' : 'size')); f.replaceWith(p); n.push(p); });
    if (n.length) { const r = document.createRange(), u = n[n.length - 1]; r.setStart(n[0], 0); r.setEnd(u, u.childNodes.length); s.removeAllRanges(); s.addRange(r); rango = r.cloneRange(); }
  });
  pintaEstado();
}
/* Tramos de texto dentro de la selección */
function tramos() { const o = []; if (rango && !rango.collapsed) textos(t => { if (!rango.intersectsNode(t)) return; const a = t === rango.startContainer ? rango.startOffset : 0, b = t === rango.endContainer ? rango.endOffset : t.length; if (b > a) o.push([t, a, b]); }); return o; }
let caja = 0;
function mayus() {
  restaura(); const l = tramos(); if (!l.length) return avisa('Primero seleccioná el texto');
  const f = [x => x.toLocaleUpperCase('es'), x => x.toLocaleLowerCase('es'), x => x.toLocaleLowerCase('es').replace(/(^|[\s(¿¡“"«])(\p{L})/gu, (a, b, c) => b + c.toLocaleUpperCase('es'))][caja++ % 3], [a, , ] = l[0], u = l[l.length - 1], i = l[0][1]; let fin = u[2];
  opera(() => l.forEach(([t, x, y]) => { const n = f(t.data.slice(x, y)); if (t === u[0]) fin = x + n.length; t.data = t.data.slice(0, x) + n + t.data.slice(y); }));
  getSelection().setBaseAndExtent(a, i, u[0], fin);
}
/* Copiar formato: primer toque copia, segundo aplica a lo seleccionado */
let molde = null;
const formatoEn = n => { const c = []; for (let x = n.nodeType === 1 ? n : n.parentNode; x && x !== ed; x = x.parentNode) c.unshift(x); return c.filter(x => !esBloque(x)).reduce((f, x) => Modelo.formato(x, f), {}); };
function copiaFormato() {
  restaura();
  if (!molde) { const b = bloqueDe(nodoIni()); let n = rango.startContainer; if (n.nodeType === 3 && rango.startOffset === n.length && !rango.collapsed) n = (tramos()[0] || [n])[0]; const f = formatoEn(n); delete f.tc; delete f.cm; delete f.ref; molde = { f, b: b && { est: b.nodeName, css: b.style.cssText } }; cinta(); return avisa('Formato copiado. Seleccioná el texto y tocá Pegar formato.'); }
  const l = tramos(); if (!l.length) { molde = null; cinta(); return avisa('Copiar formato cancelado'); }
  const m = molde; if (!m.fijo) molde = null;
  opera(() => {
    const bs = bloquesSel(), enteros = bs.filter(b => { const t = l.filter(x => b.contains(x[0])).reduce((s, x) => s + x[2] - x[1], 0); return t >= b.textContent.length; }), hechos = [];
    l.forEach(([t, a, b]) => { let x = t; if (b < x.length) x.splitText(b); if (a) x = x.splitText(a); const d = document.createElement('div'); d.innerHTML = Modelo.htmlRun({ ...m.f, x: x.data }); let p = x; const cm = x.parentElement.closest('.cm,ins,del,.ref,.cl-n'); 
      // sale de los formatos anteriores partiendo los elementos que lo envuelven
      while (p.parentNode !== ed && !esBloque(p.parentNode) && !(cm && p.parentNode === cm) && !/^T[DH]$/.test(p.parentNode.nodeName)) { const q = p.parentNode, c = q.cloneNode(false); while (p.nextSibling) c.append(p.nextSibling); if (c.childNodes.length) q.after(c); q.after(p); if (!q.childNodes.length) q.remove(); }
      const k = [...d.childNodes]; p.replaceWith(...k); hechos.push(...k); });
    if (m.b) enteros.forEach(b => { if (b.nodeName === 'LI' || m.b.est === 'LI' || b.classList.contains('clausula')) return; b.style.cssText = m.b.css; if (b.nodeName !== m.b.est) { const n = document.createElement(m.b.est); [...b.attributes].forEach(x => n.setAttribute(x.name, x.value)); n.append(...b.childNodes); b.replaceWith(n); } });
    if (hechos.length) { const r = document.createRange(); r.setStartBefore(hechos[0]); r.setEndAfter(hechos[hechos.length - 1]); const s = getSelection(); s.removeAllRanges(); s.addRange(r); rango = r.cloneRange(); }
  });
  cinta();
}
function borraFormato() { restaura(); opera(() => { document.execCommand('removeFormat'); if (!rango.collapsed) tramos().forEach(([t]) => { for (let x = t.parentNode; x && x !== ed && !esBloque(x); x = x.parentNode) if (x.nodeName === 'SPAN' && !x.className) x.removeAttribute('style'); }); bloquesSel().forEach(b => { b.removeAttribute('style'); b.removeAttribute('data-tabs'); b.classList.remove('sig', 'jun', 'm-caja', 'm-izq', 'm-sup', 'm-inf', 'm-aye'); if (!b.className) b.removeAttribute('class'); if (/^(H[1-6]|BLOCKQUOTE)$/.test(b.nodeName)) document.execCommand('formatBlock', false, 'P'); }); }); pintaEstado(); }
/* Sangría: las listas cambian de nivel; los párrafos se corren media pulgada */
const mueve = d => { restaura(); const l = bloquesSel(); if (l.some(b => b.nodeName === 'LI')) return cmd(d > 0 ? 'indent' : 'outdent'); enParrafos(b => { const n = Math.max(0, Math.round((parseFloat(b.style.marginLeft) || 0) / 48) + d); b.style.marginLeft = n ? n * 48 + 'px' : ''; if (!b.getAttribute('style')) b.removeAttribute('style'); }); };
const alInicio = b => { const r = document.createRange(); r.selectNodeContents(b); r.setEnd(rango.startContainer, rango.startOffset); return !r.toString().replace(/\u200b/g, ''); };
function tabula(atras) {
  restaura(); const b = bloqueDe(nodoIni()), n = nodoIni(), c = (n.nodeType === 1 ? n : n.parentElement).closest('td,th');
  if (c && ed.contains(c)) { const t = c.closest('table'), l = [...t.querySelectorAll('td,th')], i = l.indexOf(c) + (atras ? -1 : 1); if (i < 0) return; if (i >= l.length) { A.filaMas(); l.splice(0, l.length, ...t.querySelectorAll('td,th')); } const r = document.createRange(); r.selectNodeContents(l[i]); if (!l[i].textContent) { r.selectNodeContents(l[i].firstElementChild || l[i]); r.collapse(true); } rango = r; return restaura(true); }
  if (b && b.nodeName === 'LI' || !rango.collapsed) return mueve(atras ? -1 : 1);
  if (b && alInicio(b)) { if (atras ? !b.style.textIndent : b.style.textIndent) return mueve(atras ? -1 : 1); return enParrafos(x => { x.style.textIndent = atras ? '' : '36pt'; if (!x.getAttribute('style')) x.removeAttribute('style'); }); }
  if (!atras) meteTab();
}
/* "1. " o "- " al inicio de un párrafo crea la lista, como en Word */
function autoLista(e) {
  if (e.inputType !== 'insertText' || !/^[ \u00a0]$/.test(e.data || '')) return; const s = getSelection(); if (!s.isCollapsed || !s.anchorNode) return; const b = bloqueDe(s.anchorNode); if (!b || b.nodeName !== 'P' || b.classList.contains('clausula')) return;
  const r = document.createRange(); r.selectNodeContents(b); r.setEnd(s.anchorNode, s.anchorOffset); const m = /^(1[.)]|[-*•–])[ \u00a0]$/.exec(r.toString()); if (!m) return;
  rango = s.getRangeAt(0).cloneRange(); foto(); r.deleteContents(); if (!b.textContent && !b.querySelector('br,img')) b.append(document.createElement('br')); const q = document.createRange(); q.selectNodeContents(b); q.collapse(true); rango = q; restaura(true); cmd(/^1/.test(m[1]) ? 'insertOrderedList' : 'insertUnorderedList');
}
ed.addEventListener('input', autoLista);
ed.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); return tabula(e.shiftKey); }
  const b = rango && rango.collapsed && bloqueDe(nodoIni());
  // Retroceso al inicio: primero quita la sangría, como en Word
  if (e.key === 'Backspace' && b && b.nodeName !== 'LI' && (b.style.textIndent || b.style.marginLeft) && alInicio(b)) { e.preventDefault(); return enParrafos(x => { if (x.style.textIndent) x.style.textIndent = ''; else x.style.marginLeft = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); }); }
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase(), al = { l: 'justifyLeft', e: 'justifyCenter', r: 'justifyRight', j: 'justifyFull' }[k];
  if (al && !e.shiftKey) { e.preventDefault(); cmd(al); } else if (k === 'enter') { e.preventDefault(); A.salto(); } else if (k === ' ') { e.preventDefault(); borraFormato(); } else if (e.shiftKey && (k === '>' || k === '<')) { e.preventDefault(); const t = tamAct(); letra('fontSize', Math.max(6, t + (k === '>' ? 1 : -1)) + 'pt'); }
});
const elAct = () => { if (!rango || !ed.contains(rango.startContainer)) return null; let n = nodoIni(); if (n.nodeType === 3 && rango.startOffset === n.length && !rango.collapsed) { const t = tramos()[0]; if (t) n = t[0]; } return n.nodeType === 1 ? n : n.parentElement; };
const tamAct = () => { const n = elAct(); return n ? Math.round(parseFloat(getComputedStyle(n).fontSize) * 1.5) / 2 : doc.aj.tam; };
function pintaLetra() {
  const n = elAct(), t = $('[data-s=tam]'), f = $('[data-s=fuente]'); if (!t || !f) return; const pon = (s, v) => { if (![...s.options].some(o => o.value === v)) s.add(new Option(v, v)); s.value = v; };
  pon(t, String(tamAct())); pon(f, n && n !== ed ? getComputedStyle(n).fontFamily.split(',')[0].replace(/["']/g, '') : doc.aj.fuente);
}
const MTW = s => String(parseFloat(s.getPropertyValue('--bw')) || '');
function parrafo() {
  restaura(); const l = bloquesSel(), g = rango; if (!l.length) return avisa('Poné el cursor en un párrafo'); const b = l[0], s = b.style, pt = v => v ? Modelo.pt(v) : '', pr = parseFloat(pt(s.textIndent)) || 0, fo = ((Modelo.deHTML(`<p style="background-color:${s.backgroundColor || '#fff'}">x</p>`)[0]) || {}).fondo || '';
  const c = panel('Párrafo', '<p class="nota">Se aplica al párrafo del cursor o a los que tengás seleccionados.</p><div class="dos">' + lista('ql', 'Interlineado', [['', 'El del documento'], [1, 'Sencillo'], [1.15, '1,15'], [1.5, '1,5'], [2, 'Doble'], [2.5, '2,5'], [3, 'Triple']].concat([1, 1.15, 1.5, 2, 2.5, 3, 0].includes(+s.getPropertyValue('--il')) ? [] : [[+s.getPropertyValue('--il'), s.getPropertyValue('--il')]]), +s.getPropertyValue('--il') || '') + lista('qp', 'Primera línea', [['', 'Normal'], [36, 'Con sangría'], [-36, 'Francesa']], pr > 0 ? 36 : pr < 0 ? -36 : '') + campo('qa', 'Espacio antes (pt)', pt(s.marginTop), 'type="number" min="0" max="72" inputmode="numeric" placeholder="normal"') + campo('qd', 'Espacio después (pt)', pt(s.marginBottom), 'type="number" min="0" max="72" inputmode="numeric" placeholder="normal"') + campo('qr', 'Sangría derecha (cm)', s.marginRight ? String(Math.round(pt(s.marginRight) / 28.35 * 10) / 10).replace('.', ',') : '', 'inputmode="decimal" placeholder="0"') + lista('qm', 'Borde', [['', 'Ninguno'], ['caja', 'Recuadro'], ['izq', 'Línea a la izquierda'], ['sup', 'Línea arriba'], ['inf', 'Línea abajo'], ['aye', 'Arriba y abajo']], (/(?:^| )m-(\w+)/.exec(b.className) || [])[1] || '') + lista('qms', 'Tipo de línea', [['', 'La de siempre'], ['solid', 'Continua'], ['double', 'Doble'], ['dashed', 'Rayas'], ['dotted', 'Puntos']], s.getPropertyValue('--bs').trim()) + lista('qmw', 'Grosor', [['0.5', 'Fino'], ['1', 'Medio'], ['1.5', 'Grueso'], ['3', 'Muy grueso'], ['6', 'Franja']].concat(MTW(s) && !['0.5', '1', '1.5', '3', '6'].includes(MTW(s)) ? [[MTW(s), MTW(s) + ' pt']] : []), MTW(s) || '1') + `<label class="c">Color del borde<input type="color" id="qmc" value="${/^#[0-9a-f]{6}$/i.test(s.getPropertyValue('--bc').trim()) ? s.getPropertyValue('--bc').trim() : '#1f3a5f'}"></label>` + lista('qf', 'Sombreado', [['', 'Ninguno'], ['f2f2f2', 'Gris claro'], ['d9d9d9', 'Gris'], ['ddebf7', 'Celeste'], ['e2efda', 'Verde claro'], ['fff2cc', 'Amarillo claro'], ['fce4d6', 'Naranja claro'], ['f7e1e6', 'Rosado']].concat(fo && !['f2f2f2', 'd9d9d9', 'ddebf7', 'e2efda', 'fff2cc', 'fce4d6', 'f7e1e6'].includes(fo) ? [[fo, 'El actual']] : []), fo) + `</div><label class="k"><input type="checkbox" id="q1"${b.classList.contains('sig') ? ' checked' : ''}>No separar del párrafo siguiente</label><label class="k"><input type="checkbox" id="q2"${b.classList.contains('jun') ? ' checked' : ''}>No partir el párrafo entre dos hojas</label><button class="ppal">Aplicar</button>`);
  c.querySelector('.ppal').onclick = () => { const il = val('ql'), p = val('qp'), n = i => { const v = val(i); return v === '' ? '' : Math.min(72, Math.max(0, +v || 0)) + 'pt'; }, an = n('qa'), de = n('qd'), dr = Math.min(12, Math.max(0, parseFloat(val('qr').replace(',', '.')) || 0)), mr = val('qm'), bs = val('qms'), bw = val('qmw'), bc = $('#qmc').value, fd = val('qf'), k1 = $('#q1').checked, k2 = $('#q2').checked; cerrar(); rango = g; restaura(true); enParrafos(x => { il ? x.style.setProperty('--il', il) : x.style.removeProperty('--il'); x.style.textIndent = p ? p + 'pt' : ''; x.style.marginTop = an; x.style.marginBottom = de; x.style.marginRight = dr ? Math.round(dr * 28.35 * 2) / 2 + 'pt' : ''; if (+p < 0 && !(parseFloat(x.style.marginLeft) > 0)) x.style.marginLeft = '48px'; x.style.backgroundColor = fd ? '#' + fd : ''; x.classList.remove('m-caja', 'm-izq', 'm-sup', 'm-inf', 'm-aye'); if (mr) x.classList.add('m-' + mr); for (const [k, v] of [['--bs', bs], ['--bw', (bs === 'double' ? Math.max(1.5, bw) : bw) + 'pt'], ['--bc', bc]]) mr && bs ? x.style.setProperty(k, v) : x.style.removeProperty(k); x.classList.toggle('sig', k1); x.classList.toggle('jun', k2); if (!x.className) x.removeAttribute('class'); if (!x.getAttribute('style')) x.removeAttribute('style'); }); };
}

/* ---------- teclado del teléfono ----------
   En iPhone el teclado tapa la página: se ajusta la altura para que la barra quede siempre a la vista. */
const vv = window.visualViewport;
function teclado() { if (!vv || vv.scale > 1.05) return; const t = innerHeight - vv.height > 120 || vv.height < 420 && matchMedia('(pointer:coarse)').matches, b = document.body; b.style.height = Math.round(vv.height) + 'px'; b.style.transform = vv.offsetTop ? `translateY(${Math.round(vv.offsetTop)}px)` : ''; b.classList.toggle('teclado', t); if (t && document.activeElement === ed) requestAnimationFrame(veCursor); }
function veCursor() { const s = getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0); let q = r.getBoundingClientRect(); if (!q.height) { const n = r.startContainer.nodeType === 1 ? r.startContainer.childNodes[r.startOffset] || r.startContainer : r.startContainer.parentElement; q = (n.nodeType === 1 ? n : n.parentElement).getBoundingClientRect(); } const m = $('#mesa').getBoundingClientRect(); if (q.bottom > m.bottom - 12) $('#mesa').scrollTop += q.bottom - m.bottom + 40; else { const t = m.top; if (q.top < t) $('#mesa').scrollTop -= t - q.top + 20; } }
if (vv && matchMedia('(pointer:coarse)').matches) { vv.addEventListener('resize', teclado); vv.addEventListener('scroll', teclado); }

const versalitas = () => { const n = elAct(); letra('fontVariantCaps', n && getComputedStyle(n).fontVariantCaps === 'small-caps' ? 'normal' : 'small-caps'); };
Object.assign(A, { mayus, versalitas, copiaFormato, borraFormato, parrafo, masSangria: () => mueve(1), menosSangria: () => mueve(-1),
  borraTabla: () => enTabla(c => c.closest('table').remove()),
  bordes: () => enTabla(c => c.closest('table').classList.toggle('sin-borde')) });
