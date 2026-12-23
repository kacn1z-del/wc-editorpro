/* ---------- tablas como en Word ----------
   Se inserta dentro de app.js. Todo se calcula sobre la cuadrícula real, para que las celdas unidas hacia
   la derecha o hacia abajo no se descuadren al agregar o quitar filas y columnas. */
const rejaT = t => { const G = [...t.rows].map(() => []); [...t.rows].forEach((r, i) => { let j = 0; for (const c of r.cells) { while (G[i][j]) j++; for (let y = 0; y < (c.rowSpan || 1) && i + y < G.length; y++) for (let x = 0; x < c.colSpan; x++) G[i + y][j + x] = c; } }); return G; };
const lugarC = (G, c) => { for (let i = 0; i < G.length; i++) { const j = G[i].indexOf(c); if (j >= 0) return [i, j]; } return [0, 0]; }, anchoG = G => Math.max(1, ...G.map(f => f.length));
const ponSpan = (c, k, n) => { if (n > 1) c[k] = n; else c.removeAttribute(k.toLowerCase()); }, celdaV = m => { const n = document.createElement(m ? m.nodeName : 'td'); if (m && m.getAttribute('style')) n.setAttribute('style', m.getAttribute('style')); n.innerHTML = '<p><br></p>'; return n; };
/* Pone una celda en su lugar dentro de la fila i, según la columna que le toca */
const meteC = (t, G, i, j, n) => { const f = t.rows[i], s = [...f.cells].find(c => lugarC(G, c)[1] >= j && G[i].includes(c)); s ? s.before(n) : f.append(n); };
const cursorEn = c => { if (!c || !c.isConnected) return; rango = document.createRange(); rango.selectNodeContents(c.querySelector('p,li,h1,h2,h3') || c); rango.collapse(true); restaura(true); };
/* Quita filas que quedaron sin celdas propias y columnas que ya nadie usa */
function puleT(t) {
  for (let i = t.rows.length - 1; i >= 0; i--) if (!t.rows[i].cells.length) { const G = rejaT(t); new Set(G[i]).forEach(c => c && ponSpan(c, 'rowSpan', c.rowSpan - 1)); t.rows[i].remove(); }
  const G = rejaT(t), n = anchoG(G), g = t.querySelector(':scope > colgroup'); if (g && g.children.length !== n) g.remove(); if (!t.rows.length) t.remove();
}
function masFila(c, d) {
  const t = c.closest('table'), G = rejaT(t), [i, j] = lugarC(G, c), k = d > 0 ? i + (c.rowSpan || 1) : i, m = d > 0 ? k - 1 : i, f = t.rows[m].cloneNode(false); let foco = null;
  for (let x = 0; x < anchoG(G);) { const q = G[m][x]; if (!q) { x++; continue; } const w = q.colSpan; if (k > 0 && k < G.length && G[k][x] && G[k][x] === G[k - 1][x]) ponSpan(G[k][x], 'rowSpan', G[k][x].rowSpan + 1); else { const n = celdaV(q); ponSpan(n, 'colSpan', w); f.append(n); if (x <= j) foco = n; } x += w; }
  k < t.rows.length ? t.rows[k].before(f) : t.rows[t.rows.length - 1].after(f);
}
function masCol(c, d) {
  const t = c.closest('table'), G = rejaT(t), j = lugarC(G, c)[1], k = d > 0 ? j + c.colSpan : j, cr = new Set(); t.querySelectorAll(':scope > colgroup').forEach(x => x.remove());
  G.forEach((f, i) => { const q = f[k]; if (k > 0 && q && q === f[k - 1]) { if (!cr.has(q)) { cr.add(q); q.colSpan++; } return; } const v = f[d > 0 ? k - 1 : k], n = celdaV(v && v.style.backgroundColor ? v : null); meteC(t, G, i, k, n); });
}
function menosFila(c) {
  const t = c.closest('table'), G = rejaT(t), [i, j] = lugarC(G, c); if (G.length < 2) return t.remove();
  for (const q of new Set(G[i])) { if (!q || q.rowSpan < 2) continue; const [y, x] = lugarC(G, q); ponSpan(q, 'rowSpan', q.rowSpan - 1); if (y === i) meteC(t, G, i + 1, x, q); }
  t.rows[i].remove(); puleT(t); if (t.isConnected) { const H = rejaT(t); cursorEn(H[Math.min(i, H.length - 1)][j]); }
}
function menosCol(c) {
  const t = c.closest('table'), G = rejaT(t), [i, j] = lugarC(G, c); if (anchoG(G) < 2) return t.remove(); t.querySelectorAll(':scope > colgroup').forEach(x => x.remove());
  new Set(G.map(f => f[j])).forEach(q => { if (q) q.colSpan > 1 ? ponSpan(q, 'colSpan', q.colSpan - 1) : q.remove(); }); puleT(t); if (t.isConnected) { const H = rejaT(t), f = H[Math.min(i, H.length - 1)]; cursorEn(f[Math.min(j, f.length - 1)]); }
}
/* Une todas las celdas del rectángulo que va de a hasta b */
function uneC(t, a, b) {
  const G = rejaT(t); let y0 = 1e9, x0 = 1e9, y1 = -1, x1 = -1; const mete = q => { G.forEach((f, y) => f.forEach((z, x) => { if (z === q) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); } })); }; mete(a); mete(b);
  for (let v = -1, n = 0; n !== v;) { v = n; const S = new Set(); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G[y][x]) S.add(G[y][x]); S.forEach(mete); n = S.size + (y1 - y0 + 1) * 1e4 + (x1 - x0 + 1) * 1e6; }
  const o = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G[y][x] && !o.includes(G[y][x])) o.push(G[y][x]); const c = o[0], lleno = q => q.textContent.trim() || q.querySelector('img');
  for (const q of o.slice(1)) { if (lleno(q)) { if (!lleno(c)) c.innerHTML = ''; c.append(...q.childNodes); } q.remove(); } if (!c.firstChild) c.innerHTML = '<p><br></p>'; ponSpan(c, 'colSpan', x1 - x0 + 1); ponSpan(c, 'rowSpan', y1 - y0 + 1); puleT(t); cursorEn(c);
}
const celdaDe = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement), c = e && e.closest('td,th'); return c && ed.contains(c) ? c : null; };
function unir(dir) {
  enTabla(c => { const t = c.closest('table'), z = !rango.collapsed && celdaDe(rango.endContainer); if (!dir && z && z !== c && z.closest('table') === t) return uneC(t, c, z); const G = rejaT(t), [i, j] = lugarC(G, c), s = dir ? (G[i + c.rowSpan] || [])[j] : G[i][j + c.colSpan]; if (!s) return avisa(dir ? 'No hay celda abajo' : 'No hay celda a la derecha. También podés seleccionar varias celdas y unirlas.'); uneC(t, c, s); });
}
function separar() {
  enTabla(c => { const w = c.colSpan, h = c.rowSpan; if (w < 2 && h < 2) return avisa('Esa celda no está unida'); const t = c.closest('table'), [i, j] = lugarC(rejaT(t), c); ponSpan(c, 'colSpan', 1); ponSpan(c, 'rowSpan', 1); let u = c; for (let x = 1; x < w; x++) { const n = celdaV(c); u.after(n); u = n; }
    for (let y = 1; y < h; y++) { const G = rejaT(t); for (let x = w - 1; x >= 0; x--) { const n = celdaV(c), s = [...t.rows[i + y].cells].find(q => lugarC(G, q)[1] >= j && !q.dataset.nv); n.dataset.nv = 1; const p = [...t.rows[i + y].cells].find(q => q.dataset.nv); p ? p.before(n) : s ? s.before(n) : t.rows[i + y].append(n); } } t.querySelectorAll('[data-nv]').forEach(n => n.removeAttribute('data-nv')); });
}

/* Diseños listos: encabezado de color, filas alternas y total */
const DIS_T = [['Azul marino', '1f3a5f', 'ffffff', 'eaf0f7'], ['Azul', '2e75b6', 'ffffff', 'ddebf7'], ['Verde', '1b8a4b', 'ffffff', 'e2efda'], ['Vino', '7b1e3a', 'ffffff', 'f7e9ee'], ['Gris', '595959', 'ffffff', 'f2f2f2'], ['Claro', 'd9e2ec', '', ''], ['Dorado', 'bf8f00', 'ffffff', 'fff2cc'], ['Sencilla', '', '', '']];
function propTabla() {
  restaura(); const c0 = rango && celdaDe(rango.startContainer); if (!c0) return avisa('Poné el cursor dentro de una tabla'); const g = rango, t = c0.closest('table');
  const c = panel('Diseño de la tabla', '<div class="temas">' + DIS_T.map(([n, a, b, z], i) => `<button data-i="${i}" style="background:${a ? `linear-gradient(#${a} 34%,#${z || 'ffffff'} 34%)` : '#fff'};color:#222;text-shadow:none;${a ? 'padding-top:20px;' : ''}border:1px solid #808080">${n}</button>`).join('') + `</div><label class="k"><input type="checkbox" id="tb" checked>Filas alternas de color</label><label class="k"><input type="checkbox" id="tt">La última fila es el total</label><h3>Opciones</h3><label class="k"><input type="checkbox" id="tc"${t.classList.contains('cab') ? ' checked' : ''}>Repetir la primera fila en cada hoja</label>` + '<div class="dos">' + lista('tv', 'Texto en la altura de la celda', [['', 'Arriba'], ['middle', 'Al centro'], ['bottom', 'Abajo']], c0.style.verticalAlign || '') + lista('ta', 'Se aplica a', [['t', 'Toda la tabla'], ['f', 'Esta fila'], ['c', 'Esta celda']], 't') + '</div><button class="ppal">Aplicar opciones</button>');
  const lim = q => q.getAttribute('style') || q.removeAttribute('style'), op = () => { $('#tc').checked ? t.classList.add('cab') : t.classList.remove('cab'); if (!t.className) t.removeAttribute('class'); };
  c.querySelector('.ppal').onclick = () => { const v = val('tv'), a = val('ta'); opera(() => { op(); (a === 't' ? [...t.rows].flatMap(r => [...r.cells]) : a === 'f' ? [...c0.parentNode.cells] : [c0]).forEach(q => { q.style.verticalAlign = v; lim(q); }); }); cerrar(); rango = g; restaura(true); };
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const [, a, x, z] = DIS_T[b.dataset.i], alt = $('#tb').checked, tot = $('#tt').checked; let n = null; opera(() => {
    op(); const m = Modelo.leer({ childNodes: [t] })[0], U = m.filas.length - 1, letra = (bs, h) => bs.forEach(p => { if (p.t !== 'p') return; p.runs.forEach(r => { if (r.x == null) return; if (r.color === 'ffffff') delete r.color; if (h) { r.b = true; if (h === 1 && x) r.color = x; } }); });
    m.borde = true; m.filas.forEach((f, i) => f.forEach(q => { const h = !i && a ? 1 : tot && i === U ? 2 : 0; delete q.fondo; if (h === 1) q.fondo = a; else if (alt && z && i % 2 === 0) q.fondo = z; letra(q.bloques, h); })); const d = document.createElement('div'); d.innerHTML = Modelo.html([m]); n = d.firstElementChild; t.replaceWith(n); }); cerrar(); if (n) cursorEn(n.querySelector('td,th')); avisa('Diseño aplicado'); });
}
/* Suma los montos de arriba en la columna, o los de la izquierda si arriba no hay */
function sumaCol() {
  enTabla(c => { const G = rejaT(c.closest('table')), [i, j] = lugarC(G, c), nu = l => [...new Set(l)].filter(q => q && q !== c).map(q => q.innerText.trim()).filter(x => /\d/.test(x) && /^[-(₡$€\s]*[\d.,\s]+\)?$/.test(x)); let l = nu(G.slice(0, i).map(f => f[j])); if (!l.length) l = nu(G[i].slice(0, j)); if (!l.length) return avisa('No hay números arriba ni a la izquierda');
    const s = l.reduce((t, x) => t + Utiles.numero(x) * (/^\s*[-(]/.test(x.replace(/[₡$€]/g, '')) ? -1 : 1), 0), mo = l.map(x => (/[₡$€]/.exec(x) || [''])[0]).find(Boolean) || '', dec = l.some(x => /[.,]\d{1,2}\)?$/.test(x)), y = Math.abs(Math.round(s * 100) / 100), [e, d] = y.toFixed(2).split('.'), x = (s < 0 ? '-' : '') + mo + e.replace(/\B(?=(\d{3})+$)/g, '.') + (dec ? ',' + d : ''); const p = c.querySelector('p') || c; p.innerHTML = `<b>${x}</b>`; const ar = G[i - 1] && G[i - 1][j] && G[i - 1][j].querySelector('p'); if (ar && ar.style && ar.style.textAlign) p.style.textAlign = ar.style.textAlign; cursorEn(c); avisa(`Suma de ${l.length} celdas. No cambia sola: si corregís un monto, volvé a sumar.`); });
}
Object.assign(A, { filaMas: () => enTabla(c => masFila(c, 1)), filaArriba: () => enTabla(c => masFila(c, -1)), colMas: () => enTabla(c => masCol(c, 1)), colIzq: () => enTabla(c => masCol(c, -1)), filaMenos: () => enTabla(menosFila), colMenos: () => enTabla(menosCol), unir: () => unir(0), unirAbajo: () => unir(1), separar, propTabla, sumaCol });
