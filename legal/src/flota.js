/* ---------- imágenes con texto al lado ----------
   La imagen lleva data-fl: "l" (a la izquierda) o "r" (a la derecha). En la vista de hojas los márgenes entre páginas ya son flotantes,
   y el navegador no deja que otro flotante quede más arriba que ellos. Por eso cada párrafo vecino se encierra (flow-root), el de la
   imagen mide solo su texto, y los que siguen reciben un hueco del mismo ancho hasta que la imagen termina. */
const Q_FL = 'img[data-fl],[data-ci]', SEP_FL = 14, BAJO_FL = 6;
function flotantes(B, sel, k, tope, pone) {
  const r = { reglas: [], alto: new Map(), hueco: new Map() }; if (!ed.querySelector(Q_FL)) return r;
  const altoT = e => { const t = e.getBoundingClientRect(), cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5, w = document.createTreeWalker(e, 4), q = document.createRange(); let y = -1, n; while ((n = w.nextNode())) { if (n.parentElement.closest('[data-ci]')) continue; q.selectNodeContents(n); for (const x of q.getClientRects()) if (x.height) y = Math.max(y, (x.top + x.height / 2 - t.top) / k + lh / 2); } return y < 0 ? lh : y; };
  /* con el ancho fijo: si no, al lado de un margen entre hojas el navegador lo encoge hasta cero */
  const enc = e => `${sel(e)}{display:flow-root;box-sizing:border-box;width:${(e.getBoundingClientRect().width / k).toFixed(2)}px}`;
  const pasa = e => /^(P|H[1-6])$/.test(e.nodeName) && !e.classList.contains('salto') && !e.style.border && !e.style.borderLeft && !e.style.backgroundColor && !e.dataset.marco && !e.querySelector('img,[data-ci]');
  for (let i = 0; i < B.length; i++) {
    const e = B[i], im = /^(P|H[1-6]|BLOCKQUOTE)$/.test(e.nodeName) && e.querySelector(Q_FL); if (!im) continue; const ci = !im.dataset.fl;
    r.reglas.push(enc(e)); pone(r.reglas); const T = altoT(e), alto = Math.max(...[...e.querySelectorAll(Q_FL)].map(x => (x.getBoundingClientRect().bottom - e.getBoundingClientRect().top) / k)) + (ci ? 0 : BAJO_FL);
    if (T > tope * .8 || alto > tope) { r.reglas.pop(); r.reglas.push(`${sel(e)} img[data-fl]{float:none;display:block}${sel(e)} [data-ci]{float:none;font-size:inherit;line-height:inherit}`); pone(r.reglas); continue; }
    r.alto.set(e, Math.max(T, alto)); if (alto <= T + 2 || e.querySelectorAll(Q_FL).length > 1) continue;
    const lado = im.dataset.fl === 'r' ? 'right' : 'left', ancho = n => { const a = im.getBoundingClientRect(), b = n.getBoundingClientRect(); return Math.max(0, (lado === 'left' ? a.right - b.left : b.right - a.left) / k + (ci ? 4 : SEP_FL)); }, fondo = () => im.getBoundingClientRect().bottom / k + (ci ? 0 : BAJO_FL); let ant = e, Ta = T;
    for (let j = i + 1; j < B.length && B[j].parentNode === e.parentNode && pasa(B[j]); j++) {
      const n = B[j], base = r.reglas.length; r.reglas.push(`${sel(ant)}{height:${Ta.toFixed(1)}px}`); pone(r.reglas); const falta = fondo() - n.getBoundingClientRect().top / k; if (falta < 4) break; const an = ancho(n);
      r.reglas.push(`${enc(n)}${sel(n)}::before{content:"";float:${lado};width:${an.toFixed(1)}px;height:${falta.toFixed(1)}px}`); pone(r.reglas); const t = altoT(n); if (t > tope * .8) { r.reglas.length = base; pone(r.reglas); break; }
      r.hueco.set(n, e); i = j; if (t >= falta - 2) break; ant = n; Ta = t;
    }
  }
  return r;
}
/* Pone o quita el texto al lado. Si la imagen estaba sola en su renglón, pasa al párrafo que sigue */
function alLado(im, lado) {
  const b = bloqueDe(im); if (!lado) { if (!im.dataset.fl) return; delete im.dataset.fl; if (b && b.textContent.trim()) { const p = document.createElement('p'); b.before(p); p.append(im); } return; }
  im.dataset.fl = lado; if (!b) return; const s = b.nextElementSibling; let en = b; if (b.nodeName === 'P' && !b.textContent.replace(/\u200b/g, '').trim() && b.querySelectorAll('img').length === 1 && !b.classList.contains('salto') && s && s.nodeName === 'P' && s.textContent.trim() && !s.classList.contains('salto')) en = s; const a = im.closest('a'); en.prepend(a && b.contains(a) && a.children.length === 1 && !a.textContent ? a : im); if (en !== b) b.remove(); else if (/center|right/.test(b.style.textAlign)) b.style.textAlign = '';
}

/* ---------- barrita al seleccionar y menú del botón derecho ---------- */
const miniB = document.createElement('div'); miniB.id = 'mini'; miniB.hidden = true; miniB.setAttribute('role', 'toolbar'); miniB.setAttribute('aria-label', 'Herramientas rápidas'); document.body.append(miniB);
const BT = (a, t, n) => `<button data-a="${a}" aria-label="${n}" title="${n}">${t}</button>`, MINI = {
  texto: () => `<button data-c="bold" aria-label="Negrita"><b>N</b></button><button data-c="italic" aria-label="Cursiva"><i>K</i></button><button data-c="underline" aria-label="Subrayado"><u>S</u></button>${BT('resaltar', '🖍️', 'Resaltar')}${BT('mayus', 'Aa', 'Mayúsculas y minúsculas')}${BT('comentar', '💬', 'Comentar')}${BT('miniMas', '⋯', 'Más opciones')}`,
  tabla: () => `${BT('filaMas', '+ Fila', 'Fila abajo')}${BT('colMas', '+ Col.', 'Columna a la derecha')}${BT('filaMenos', '− Fila', 'Quitar fila')}${BT('colMenos', '− Col.', 'Quitar columna')}${BT('sumaCol', 'Σ', 'Sumar la columna')}${BT('miniMas', '⋯', 'Más opciones')}` };
let tMini, tocoTabla = false; const cierraMini = () => { miniB.hidden = true; }, libreM = () => doc && !cerradoD() && gusto.mini !== false && $('#velo').hidden && $('#inicio').hidden && $('#menu').hidden && !document.body.classList.contains('lectura') && !candPuesto;
function ponMini(tipo, r) {
  if (miniB.dataset.k !== tipo) { miniB.innerHTML = MINI[tipo](); miniB.dataset.k = tipo; } miniB.hidden = false; const v = window.visualViewport, alto = v ? v.height + v.offsetTop : innerHeight, w = miniB.offsetWidth, h = miniB.offsetHeight, toca = matchMedia('(pointer:coarse)').matches, min = $('#mesa').getBoundingClientRect().top + 4, max = Math.min(alto, $('#info').getBoundingClientRect().top || alto) - h - 6;
  /* En el teléfono va debajo, porque arriba sale el menú del propio sistema */
  let y = toca ? r.bottom + 30 : r.top - h - 8; if (!toca && y < min) y = r.bottom + 10; if (r.bottom < min || r.top > alto) return cierraMini(); miniB.style.top = Math.max(min, Math.min(max, y)) + 'px'; miniB.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
}
function revisaMini() {
  if (!libreM()) return cierraMini(); const s = getSelection(); if (!s.rangeCount || !ed.contains(s.anchorNode) || !ed.contains(s.focusNode)) return cierraMini(); const R = s.getRangeAt(0);
  if (!s.isCollapsed) { const l = [...R.getClientRects()].filter(q => q.width > 1); if (!l.length || !s.toString().trim()) return cierraMini(); const a = l[0], z = l[l.length - 1]; return ponMini('texto', { top: a.top, bottom: z.bottom, left: Math.min(a.left, z.left), width: Math.abs(z.right - a.left) }); }
  const c = tocoTabla && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement).closest('td,th'); c && ed.contains(c) ? ponMini('tabla', c.getBoundingClientRect()) : cierraMini();
}
const pronMini = () => { clearTimeout(tMini); tMini = setTimeout(revisaMini, 220); };
document.addEventListener('selectionchange', pronMini); ed.addEventListener('click', e => { tocoTabla = !!e.target.closest('td,th') && !e.target.closest('img,.nota,a'); pronMini(); }); ed.addEventListener('input', () => { tocoTabla = false; clearTimeout(tMini); cierraMini(); }); $('#mesa').addEventListener('scroll', () => { if (!miniB.hidden) { cierraMini(); pronMini(); } }, { passive: true });
miniB.addEventListener('click', e => { if (!e.target.closest('[data-a=miniMas]')) setTimeout(() => $('#velo').hidden ? pronMini() : cierraMini(), 30); });
const opcMini = () => { const s = getSelection(), n = rango && rango.startContainer, el = n && (n.nodeType === 1 ? n : n.parentElement), t = el && el.closest('td,th') && ed.contains(el.closest('td,th')), sel = rango && !rango.collapsed;
  return [...(enFalla() ? [['orto1', '🔤', `Corregir “${esc(enFalla().w)}”`]] : []), ...(sel ? [['cortarM', '✂️', 'Cortar'], ['copiarM', '📄', 'Copiar']] : []), ['pegarTexto', '📋', 'Pegar sin formato'], ...(sel ? [['comentar', '💬', 'Comentar'], ['sinonimos', '🔁', 'Sinónimos'], ['enlace', '🔗', 'Enlace'], ['copiaFormato', '🖌️', 'Copiar formato'], ['borraFormato', '🧹', 'Borrar formato'], ['dato', '🏷️', 'Convertir en dato']] : []), ['parrafo', '¶', 'Interlineado, espacios y borde'], ...(t ? [['filaArriba', '⬆️', 'Fila arriba'], ['colIzq', '⬅️', 'Columna a la izquierda'], ['unir', '⬌', 'Unir celdas'], ['separar', '✂', 'Separar celda'], ['colorCelda', '🎨', 'Color de la celda'], ['propTabla', '▦', 'Diseño de la tabla'], ['borraTabla', '🗑️', 'Quitar tabla']] : []), ['miniNo', '🚫', 'No mostrar la barrita']]; };
async function alPorta(corta) { const g = rango && rango.cloneRange(); if (!g || g.collapsed) return; const d = document.createElement('div'); d.append(g.cloneContents()); d.querySelectorAll('del,[data-tc=del]').forEach(x => x.remove()); restaura(true); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* se intenta de la otra forma */ } if (!ok) try { await navigator.clipboard.writeText(d.innerText || d.textContent); ok = true; } catch (e) { return avisa('El navegador no dio permiso para copiar'); } if (corta) { rango = g; restaura(true); opera(() => document.execCommand('delete')); } avisa(corta ? 'Cortado' : 'Copiado'); }
Object.assign(A, { cortarM: () => alPorta(true), copiarM: () => alPorta(false), miniNo: () => { gusto.mini = false; conf(); cierraMini(); avisa('Ya no sale. Se vuelve a poner en Más → Barrita al seleccionar.'); }, miniSi: () => { gusto.mini = gusto.mini === false ? undefined : false; conf(); avisa(gusto.mini === false ? 'Barrita apagada' : 'Barrita encendida: seleccioná un texto o tocá una tabla'); },
  miniMas: () => { const g = rango; cierraMini(); const c = panel('Opciones', opcMini().map(([a, i, n]) => `<button class="fila" data-o="${a}"><span>${i} ${n}</span></button>`).join('')); c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { cerrar(); rango = g; restaura(true); corre(b.dataset.o); }); } });
/* Botón derecho en computadora. Con Mayúscula sale el menú del navegador, que tiene el corrector */
ed.addEventListener('contextmenu', e => { if (e.shiftKey || e.pointerType === 'touch' || matchMedia('(pointer:coarse)').matches || !libreM()) return; const im = e.target.closest('img'); e.preventDefault(); if (im) return editaImagen(im); const g = rango && rango.cloneRange(); cierraMini(); cierraCtx(); const d = document.createElement('div'); d.id = 'mctx'; d.setAttribute('role', 'menu'); d.innerHTML = opcMini().filter(x => x[0] !== 'miniNo').map(([a, i, n]) => `<button role="menuitem" data-o="${a}"><span>${i}</span>${n}</button>`).join('') + '<p>Mayúscula + clic derecho: menú del navegador</p>'; document.body.append(d); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, e.clientX)) + 'px'; d.style.top = Math.max(6, Math.min(innerHeight - d.offsetHeight - 6, e.clientY)) + 'px'; d.onmousedown = x => x.preventDefault(); d.querySelectorAll('[data-o]').forEach(b => b.onclick = x => { x.stopPropagation(); cierraCtx(); rango = g; restaura(true); corre(b.dataset.o); }); });
function cierraCtx() { const d = $('#mctx'); if (d && d.getAttribute('role') === 'menu') d.remove(); }
addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#mctx')) cierraCtx(); }, true); addEventListener('keydown', e => { if (e.key === 'Escape') { cierraCtx(); cierraMini(); } }); $('#mesa').addEventListener('scroll', cierraCtx, { passive: true });
