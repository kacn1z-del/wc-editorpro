/* ---------- herramientas de editor: enlaces, notas, índice, versiones, lectura y más ----------
   Se inserta dentro de app.js. */

/* Enlaces */
function editaEnlace(a) {
  if (!a) restaura(); const g = rango && rango.cloneRange(), t = a ? a.textContent : g ? g.toString() : '', varios = !a && g && !g.collapsed && bloquesSel().length > 1; if (varios) return avisa('Seleccioná texto de un solo párrafo');
  const c = panel(a ? 'Enlace' : 'Insertar enlace', campo('el', 'Texto', t) + campo('eu', 'Dirección web o correo', a ? a.getAttribute('href').replace(/^mailto:/, '') : '', 'inputmode="url" autocapitalize="off" autocorrect="off" placeholder="www.poder-judicial.go.cr"') + `<button class="ppal">${a ? 'Guardar' : 'Insertar'}</button>` + (a ? '<button class="sec" data-v="abre">Abrir</button><button class="sec" data-v="quita">Quitar enlace</button>' : ''));
  c.querySelector('.ppal').onclick = () => {
    let v = val('eu'); if (v && !/^(\w+:|www\.|#)/i.test(v) && !v.includes('@')) v = 'https://' + v; const u = Modelo.enlace(v); if (!u) return avisa('Esa dirección no es válida'); const x = $('#el').value || v; cerrar();
    if (a) return opera(() => { a.setAttribute('href', u); if (x !== a.textContent) a.textContent = x; });
    rango = g; restaura(true); opera(() => { const r = getSelection().getRangeAt(0); if (r.collapsed || x !== t) { r.deleteContents(); const n = document.createElement('a'); n.href = u; n.textContent = x; r.insertNode(n); r.setStartAfter(n); r.collapse(true); rango = r.cloneRange(); restaura(true); } else document.execCommand('createLink', false, u); });
  };
  if (a) { c.querySelector('[data-v=abre]').onclick = () => { const u = Modelo.enlace(a.getAttribute('href')); if (u) u[0] === '#' ? (cerrar(), vaA(u.slice(1))) : window.open(u, '_blank', 'noopener'); }; c.querySelector('[data-v=quita]').onclick = () => { cerrar(); opera(() => a.replaceWith(...a.childNodes)); }; }
}

/* Notas al pie: el texto viaja en la marca; el número lo pone la hoja de estilo */
function editaNota(n, fin) {
  if (n) fin = n.dataset.fin;
  if (!n) restaura(); const g = rango && rango.cloneRange();
  const c = panel((n ? 'Nota' : 'Nueva nota') + (fin ? ' al final' : ' al pie'), `<label class="c">Texto de la nota<textarea id="nt" rows="4">${esc(n ? n.dataset.nota : '')}</textarea></label><button class="ppal">${n ? 'Guardar' : 'Agregar'}</button>${n ? '<button class="sec" data-v="q">Quitar nota</button>' : `<p class="nota" style="margin-top:12px">${fin ? 'Las notas al final salen juntas en la última hoja, con números romanos.' : 'Queda al pie de su hoja, también en Word y en el PDF.'}</p>`}`); $('#nt').focus();
  c.querySelector('.ppal').onclick = () => { const x = val('nt'); if (!x) return; cerrar(); if (n) return opera(() => n.dataset.nota = x);
    rango = g; restaura(true); opera(() => { const r = getSelection().getRangeAt(0); r.collapse(false); const d = document.createElement('div'); d.innerHTML = Modelo.htmlRun({ nota: x, fin }); const s = d.firstChild; r.insertNode(s); r.setStartAfter(s); r.collapse(true); rango = r.cloneRange(); restaura(true); }); };
  if (n) c.querySelector('[data-v=q]').onclick = () => { cerrar(); opera(() => n.remove()); };
}
const htmlNotas = () => { const l = [...ed.querySelectorAll('.nota:not([data-fin])')].filter(n => !n.closest('del')); return l.length ? '<hr>' + l.map((n, i) => `<p data-n="${i}"><sup>${i + 1}</sup> ${esc(n.dataset.nota).replace(/\n/g, '<br>')}</p>`).join('') : ''; };
$('#notas').addEventListener('click', e => { const p = e.target.closest('[data-n]'); if (p) editaNota([...ed.querySelectorAll('.nota:not([data-fin])')].filter(n => !n.closest('del'))[p.dataset.n]); });

/* Índice: se dibuja aparte (shadow DOM) para que no ensucie el documento ni el deshacer */
const titulos = () => [...ed.querySelectorAll('h1,h2,h3')].filter(h => h.textContent.trim() && !h.closest('table'));
function entradas() {
  const l = titulos().map(h => ({ n: +h.nodeName[1], t: h.innerText.replace(/\s+/g, ' ').trim(), h })); if (!l.length) return l;
  if (hojas.n) { const k = $('#hoja').getBoundingClientRect(), z = k.width / (anchoHoja.w * 96); l.forEach(x => x.p = hojas.num(hojas.pag((x.h.getBoundingClientRect().top - k.top) / z))); }
  return l;
}
/* Los números de página solo existen con las hojas a la vista: se arman un momento y se vuelve */
function conHojas(f) { const m = movil, y = $('#mesa').scrollTop; if (m) { movil = false; aplica(); } try { return f(); } finally { if (m) { movil = true; aplica(); $('#mesa').scrollTop = y; } } }
function pintaIndice(l) {
  const ds = ed.querySelectorAll('.indice'); if (!ds.length) return; const T = l || todosI(); ds.forEach(d => { const k = claveI(d), l = T[k] || [], min = Math.min(3, ...l.map(x => x.n)), h = `<style>:host{all:initial;display:block;font:inherit;color:inherit}div{display:flex;gap:6px;align-items:baseline;padding:2px 0}i{flex:1;border-bottom:1px dotted #888}span{overflow-wrap:anywhere}.v{color:#6b7580;font-style:italic}</style>` + (l.length ? l.map(x => `<div style="margin-left:${(x.n - min) * 18}px"><span${x.g ? ' style="font-weight:700"' : ''}>${esc(x.t)}</span>${x.p ? `<i></i><b style="font-weight:400">${x.p}</b>` : ''}</div>`).join('') : `<div class="v">${vacioI(k)}</div>`), s = d.shadowRoot || d.attachShadow({ mode: 'open' }); if (s.innerHTML !== h) s.innerHTML = h; });
}
function pintaExtras() { numeraCampos(); recalculaF(); pintaCm(); clearTimeout(pintaTitulos.t); pintaTitulos.t = setTimeout(() => doc && !hojas.imp && pintaTitulos(), 250); pintaFinales(); pintaIndice(); clearTimeout(marcaO.t); if (gusto.orto) marcaO.t = setTimeout(marcaO, 350); const n = $('#notas'), h = htmlNotas(); if (n.innerHTML !== h) n.innerHTML = h; $('#hoja').classList.toggle('con-notas', !!h); }

/* Ir a: títulos y cláusulas del documento */
function irA() {
  const l = topes().filter(e => /^H[1-3]$/.test(e.nodeName) && e.textContent.trim() || e.classList.contains('clausula')).map(e => { const t = e.innerText.replace(/\s+/g, ' ').trim(), m = /^[^:]{3,80}(?=:)/.exec(t); return [e, e.classList.contains('clausula') ? (m ? m[0] : t.slice(0, 60)) : t.slice(0, 90), e.nodeName[0] === 'H' ? +e.nodeName[1] : 3]; });
  const c = panel('Ir a', l.length ? l.map(([, t, n], i) => `<button class="fila" data-i="${i}" style="padding-left:${8 + (n - 1) * 16}px"><span${n < 3 ? ' style="font-weight:600"' : ''}>${esc(t)}</span></button>`).join('') : '<p class="nota">Aquí salen los títulos y las cláusulas del documento. Usá los estilos Título o Subtítulo para verlos.</p>');
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const e = l[b.dataset.i][0]; cerrar(); rango = document.createRange(); rango.selectNodeContents(e); rango.collapse(true); e.scrollIntoView({ block: 'center' }); });
}

/* Símbolos */
const SIMB = { Legales: '§ ¶ ° º ª № © ® ™ † ‡', Monedas: '₡ $ € £ ¥ ¢', 'Comillas y guiones': '« » “ ” ‘ ’ – — … ¿ ¡', Números: '½ ¼ ¾ ⅓ ⅔ × ÷ ± ≤ ≥ ≠ ≈ % ‰ ∑ √ ∞ π', Marcas: '☐ ☑ ☒ ✓ ✗ • ◦ ▪ ■ □ ● ○ ★ ☆', Flechas: '→ ← ↑ ↓ ↔ ⇒ ⇔', Emojis: '😀 🙂 👍 👏 🙏 🤝 ✅ ❌ ⚠️ ❗ ❓ 📌 📎 📅 📄 📝 📞 📧 🏠 🏢 ⚖️ 🔒 🔑 💡 💰 🇨🇷', Caras: '😃 😄 😁 😉 😊 😍 🤗 🤔 😐 😮 😢 😭 😡 😴 😷 🥳 😎 🙄 😬 🤞 👌 ✌️ 👋 💪 ✍️ 👉 👈 👆 👇', Trabajo: '💼 📊 📈 📉 🗂️ 📁 📚 📖 🖊️ ✏️ 📏 🗓️ ⏰ ⌛ 🖥️ 💻 📱 🖨️ 📷 🎙️ 🔍 🔔 📣 🎓 🏆 🎯 🚀 ⭐ 🔥', 'Familia y vida': '👪 👶 👧 👦 👩 👨 👵 👴 💍 ❤️ 💙 💚 💛 🎂 🎉 🎁 🎄 ☕ 🍽️ 🥑 🌽', 'Naturaleza y lugares': '🌞 🌧️ 🌈 🌊 🌋 🏝️ 🌳 🌴 🌺 🌿 🦥 🦋 🐸 🐢 🐒 🦜 🐕 🐈 🐄 🏡 🏫 🏥 🏦 ⛪ 🚗 🚌 ✈️ ⚽' };
function simbolos() { restaura(); const g = rango, c = panel('Símbolos', Object.entries(SIMB).map(([n, s]) => `<h3>${n}</h3><div class="simb">${s.split(' ').map(x => `<button data-y="${x}">${x}</button>`).join('')}</div>`).join('')); c.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { cerrar(); rango = g; restaura(true); inserta(b.dataset.y); }); }

/* Imagen: tocarla abre tamaño y posición */
function editaImagen(im, tam) {
  if (im.dataset.fig && !tam) try { const k = JSON.parse(im.dataset.fig).f; if (Object.hasOwn(Fig.N, k)) return figura(k, im); } catch (e) { /* se trata como imagen común */ }
  const tot = () => (medE(im)[0] - 2 * doc.aj.margen) * 96, p = () => bloqueDe(im), act = Math.round((+im.getAttribute('width') || im.width) / tot() * 100), al = p() ? p().style.textAlign : '';
  const mx = fotoMx(im), c = panel('Imagen', `${mx ? '<p class="nota">Viene de Matriz Contable.</p><button class="sec on" data-mt="1" style="margin-bottom:14px">📊 Convertir en tabla para editar</button>' : ''}<label class="c">Ancho: <b id="iw">${Math.min(100, act)}</b> % de la línea<input type="range" id="ir" min="10" max="100" step="5" value="${act}"></label><button class="sec" data-v="rc">✂️ Recortar y ajustar</button><h3>Posición</h3><button class="sec${al === 'left' || !al ? ' on' : ''}" data-p="left">Izquierda</button><button class="sec${al === 'center' ? ' on' : ''}" data-p="center">Centro</button><button class="sec${al === 'right' ? ' on' : ''}" data-p="right">Derecha</button><h3>Con el texto al lado</h3><button class="sec${im.dataset.fl === 'l' ? ' on' : ''}" data-p="l">◧ Imagen a la izquierda</button><button class="sec${im.dataset.fl === 'r' ? ' on' : ''}" data-p="r">Imagen a la derecha ◨</button><button class="ppal" style="margin-top:16px">Aplicar</button><button class="sec no" data-v="q">Quitar imagen</button>`); let pos = im.dataset.fl || al || 'left'; if (im.dataset.fl) c.querySelectorAll('[data-p=left],[data-p=center],[data-p=right]').forEach(b => b.classList.remove('on')); if (mx) c.querySelector('[data-mt]').onclick = () => hayMx() ? aTablaMx(im) : avisa('Se convierte en el navegador donde está el libro de Matriz');
  $('#ir').oninput = () => $('#iw').textContent = $('#ir').value; c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pos = b.dataset.p; if (pos.length === 1 && +$('#ir').value > 60) { $('#ir').value = 40; $('#iw').textContent = '40'; } c.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); });
  c.querySelector('.ppal').onclick = () => { const k = im.naturalHeight && im.naturalWidth ? im.naturalHeight / im.naturalWidth : im.height / (+im.getAttribute('width') || im.width), w = Math.round(tot() * $('#ir').value / 100); cerrar(); opera(() => { im.setAttribute('width', w); im.setAttribute('height', Math.round(w * k)); if (pos.length === 1) return alLado(im, pos); alLado(im, ''); if (p()) p().style.textAlign = pos; }); };
  c.querySelector('[data-v=rc]').onclick = () => recorta(im);
  c.querySelector('[data-v=q]').onclick = () => { cerrar(); opera(() => { const b = p(); im.remove(); if (b && !b.textContent && !b.querySelector('br,img')) b.innerHTML = '<br>'; }); };
}
ed.addEventListener('click', e => { const n = e.target.closest('.nota'), a = e.target.closest('a'), im = e.target.closest('img'); if (a) e.preventDefault(); if (document.body.classList.contains('lectura')) { const q = (a && a.getAttribute('href') || '')[0] === '#' ? a.getAttribute('href').slice(1) : (e.target.closest('[data-rf]') || { dataset: {} }).dataset.rf; if (q) return vaA(q); const u = a && Modelo.enlace(a.getAttribute('href')); if (u) window.open(u, '_blank', 'noopener'); return; } if (e.target.closest('.ct')) return llenaCt(e.target.closest('.ct')); if (cerradoD() && !a) return; if (n) editaNota(n); else if (e.target.closest('[data-mk]')) editaMarcador(e.target.closest('[data-mk]')); else if (im) editaImagen(im); else if (a && getSelection().isCollapsed) editaEnlace(a); });

/* Tablas: color de celda, unir, separar y ancho de columnas */
const colDe = c => lugarC(rejaT(c.closest('table')), c)[1];
function anchoCol(d) { enTabla(c => { const t = c.closest('table'), n = anchoG(rejaT(t)); if (n < 2) return avisa('La tabla tiene una sola columna'); let g = t.querySelector(':scope > colgroup'); if (!g || g.children.length !== n) { if (g) g.remove(); g = document.createElement('colgroup'); g.innerHTML = `<col style="width:${Math.round(1000 / n) / 10}%">`.repeat(n); t.prepend(g); }
  const w = [...g.children].map(x => parseFloat(x.style.width)), i = colDe(c), nv = Math.min(100 - 8 * (n - 1), Math.max(8, w[i] + d)), k = (w.reduce((x, y) => x + y, 0) - nv) / (w.reduce((x, y) => x + y, 0) - w[i]); [...g.children].forEach((x, j) => x.style.width = Math.round((j === i ? nv : w[j] * k) * 10) / 10 + '%'); }); }
function colorCelda() { restaura(); const g = rango, c = panel('Color de la celda', `<div class="paleta">${['f2f2f2', 'd9d9d9', 'fff2cc', 'fce4d6', 'f8cbad', 'e2efda', 'c6e0b4', 'ddebf7', 'bdd7ee', 'e4dfec', '1f3a5f', '333333'].map(x => `<button data-k="#${x}" style="background:#${x}" aria-label="Color ${x}"></button>`).join('')}</div><label class="k"><input type="checkbox" id="kf">Toda la fila</label><button class="sec" data-k="">Sin color</button>`); c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const f = $('#kf').checked; cerrar(); rango = g; restaura(true); enTabla(x => (f ? [...x.parentNode.cells] : [x]).forEach(q => { q.style.backgroundColor = b.dataset.k; if (!q.getAttribute('style')) q.removeAttribute('style'); })); }); }

/* Buscar y reemplazar: encuentra también frases con partes en negrita u otro formato */
const pliega = s => s.replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôö]/g, 'o').replace(/[úùûü]/g, 'u').replace(/[ÁÀÂÄ]/g, 'A').replace(/[ÉÈÊË]/g, 'E').replace(/[ÍÌÎÏ]/g, 'I').replace(/[ÓÒÔÖ]/g, 'O').replace(/[ÚÙÛÜ]/g, 'U').replace(/\u00a0/g, ' ');
function halla(q, caso, pal, av) {
  if (!q) return []; let re = null; if (av) try { re = new RegExp(q, caso ? 'gu' : 'giu'); } catch (e) { return []; } const g = new Map(), o = [], nor = s => { s = pliega(s); if (caso) return s; const m = s.toLowerCase(); return m.length === s.length ? m : s; }; q = nor(q);
  textos(t => { const b = bloqueDe(t) || t.parentNode; if (!g.has(b)) g.set(b, []); g.get(b).push(t); });
  for (const ns of g.values()) { const crudo = ns.map(t => t.data).join(''), x = nor(crudo), hs = []; if (re) for (const m of crudo.matchAll(re)) m[0] && hs.push([m.index, m[0]]); else for (let k = x.indexOf(q); k >= 0; k = x.indexOf(q, k + q.length)) hs.push([k, q]); for (const [k, q] of hs) { if (pal && (/[\p{L}\p{N}]/u.test(x[k - 1] || '') || /[\p{L}\p{N}]/u.test(x[k + q.length] || ''))) continue; let i = 0; const s = []; for (const t of ns) { const a = Math.max(0, k - i), b = Math.min(t.length, k + q.length - i); if (b > a) s.push([t, a, b]); i += t.length; } o.push({ s, ctx: ns.map(t => t.data).join('').slice(Math.max(0, k - 25), k + q.length + 25) }); } }
  return o;
}
const rangoDe = h => { const r = document.createRange(), a = h.s[0], b = h.s[h.s.length - 1]; r.setStart(a[0], a[1]); r.setEnd(b[0], b[2]); return r; };
const cambiaH = (h, x) => h.s.slice().reverse().forEach(([t, a, b], i) => t.replaceData(a, b - a, i === h.s.length - 1 ? x : ''));
function buscar() {
  const s0 = rango && !rango.collapsed ? rango.toString() : '', c = panel('Buscar y reemplazar', campo('bq', 'Buscar', s0.length < 60 && !/\n/.test(s0) ? s0 : '') + campo('br', 'Reemplazar con') + '<label class="k"><input type="checkbox" id="bm">Distinguir mayúsculas</label><label class="k"><input type="checkbox" id="bp">Solo palabras completas</label><label class="k"><input type="checkbox" id="bx">Búsqueda avanzada (expresión regular)</label><div class="res" id="bn" role="status"></div><button class="sec" data-v="an">◀ Anterior</button><button class="sec" data-v="ir">Siguiente ▶</button><button class="sec" data-v="ru">Reemplazar</button><button class="sec" data-v="rt">Reemplazar todo</button>'), v = x => c.querySelector(`[data-v=${x}]`); let i = -1;
  const hall = () => { const o = halla($('#bq').value, $('#bm').checked, $('#bp').checked, $('#bx').checked); resalta('busca', o.map(rangoDe)); $('#bn').textContent = $('#bq').value ? `${o.length} resultado${o.length === 1 ? '' : 's'}` : '—'; return o; };
  const ve2 = d => { const o = hall(); if (!o.length) return i = -1; i = i < 0 ? (d > 0 ? 0 : o.length - 1) : (i + d + o.length) % o.length; const r = rangoDe(o[i]); r.startContainer.parentElement.scrollIntoView({ block: 'start' }); resalta('hallado', [r]); rango = r.cloneRange(); $('#bn').textContent = `${i + 1} de ${o.length}: …${o[i].ctx}…`; };
  ed.normalize(); ['bq', 'bm', 'bp', 'bx'].forEach(k => $('#' + k).oninput = () => { i = -1; resalta('hallado', []); hall(); }); hall(); $('#bq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ve2(e.shiftKey ? -1 : 1); } };
  v('ir').onclick = () => ve2(1); v('an').onclick = () => ve2(-1);
  v('ru').onclick = () => { if (i < 0) return ve2(1); const o = hall(); if (!o[i]) return; opera(() => cambiaH(o[i], $('#br').value)); i--; ve2(1); };
  v('rt').onclick = () => { const o = hall(); if (!o.length) return; const r = $('#br').value; opera(() => o.reverse().forEach(h => cambiaH(h, r))); i = -1; hall(); avisa(`${o.length} reemplazo${o.length === 1 ? '' : 's'}`); }; $('#bq').focus();
}

/* Versiones: una copia al abrir y otra cada 10 minutos de trabajo. Van en un registro aparte por documento. */
const idVer = i => '_ver' + i;
async function guardaVersion(nombre = '') {
  const d = doc, h = ed.innerHTML; if (!d || !ed.textContent.trim() && !ed.querySelector('img')) return false; const r = await BD.da(idVer(d.id)) || { id: idVer(d.id), l: [] }, u = r.l[r.l.length - 1];
  if (u && u.h === h) { if (nombre) { u.n = nombre; await BD.pon(r); } return !!nombre; } r.l.push({ f: Date.now(), n: nombre, h, b: d.base });
  let tot = r.l.reduce((s, x) => s + x.h.length, 0); while (r.l.length > 1 && (r.l.length > 30 || tot > 12e6)) { const k = Math.max(0, r.l.findIndex(x => !x.n)); tot -= r.l[k].h.length; r.l.splice(k, 1); } await BD.pon(r); return true;
}
let uVer = 0; const versionAuto = async (ya = false) => { if (!ya && Date.now() - uVer < 6e5) return; uVer = Date.now(); try { await guardaVersion(); } catch (e) { /* sin espacio: el documento igual se guardó */ } };
async function versiones() {
  await guardar(); const r = await BD.da(idVer(doc.id)), l = r ? r.l.slice().reverse() : [], cu = f => new Date(f).toLocaleString('es-CR', { dateStyle: 'medium', timeStyle: 'short' }), pal = h => { const d = new DOMParser().parseFromString(h, 'text/html'); return (d.body.textContent.match(/[\p{L}\p{N}]+/gu) || []).length; };
  const c = panel('Historial de versiones', campo('vn', 'Nombre (opcional)', '', 'placeholder="Antes de enviar al cliente"') + '<button class="ppal">Guardar versión ahora</button><h3 style="margin-top:16px">Versiones anteriores</h3>' + (l.map((x, i) => `<button class="fila" data-i="${i}"><span>${esc(x.n || cu(x.f))}<small>${x.n ? cu(x.f) + ' · ' : ''}${pal(x.h)} palabras</small></span></button>`).join('') || '<p class="nota">Todavía no hay.</p>') + '<p class="nota" style="margin-top:12px">Se guarda una copia al abrir el documento y cada 10 minutos mientras escribís. Solo quedan en este dispositivo.</p>');
  c.querySelector('.ppal').onclick = async () => { const ok = await guardaVersion(val('vn') || 'Versión guardada'); avisa(ok ? 'Versión guardada' : 'El documento está vacío'); versiones(); };
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = l[b.dataset.i], q = panel(x.n || cu(x.f), `<div class="previa">${Modelo.limpiar(x.h)}</div><button class="ppal">Volver a esta versión</button><button class="sec" data-v="c">Comparar con la actual</button><button class="sec" data-v="d">Abrir como copia</button>`);
    q.querySelector('.ppal').onclick = async () => { await guardaVersion(); cerrar(); opera(() => { ed.innerHTML = x.h; doc.base = x.b || null; }); rango = null; cinta(); pinta(); avisa('Versión recuperada. Podés deshacer.'); };
    q.querySelector('[data-v=d]').onclick = async () => { cerrar(); await abre(nuevoDoc(doc.titulo + ' (copia)', x.h, { aj: doc.aj, com: structuredClone(doc.com), base: x.b, exp: doc.exp })); };
    q.querySelector('[data-v=c]').onclick = async () => { cerrar(); const v = Modelo.resolver(Modelo.deHTML(x.h), true), m = Comparar.comparar(v, Modelo.resolver(Modelo.leer(ed), true)); await abre(nuevoDoc(doc.titulo + ' – comparado', Modelo.html(m), { aj: doc.aj, com: structuredClone(doc.com), base: Modelo.html(v), exp: doc.exp })); tab = 'Revisar'; cinta(); resumen(); }; });
}

/* Estadísticas */
function estadisticas() {
  const t = ed.innerText.replace(/\u200b/g, ''), w = t.match(/[\p{L}\p{N}]+/gu) || [], n = x => x.toLocaleString('es-CR'), min = x => x < 1 ? 'menos de 1 min' : Math.round(x) + ' min', pg = conHojas(() => { hojas(); return hojas.n; }); pinta();
  const f = [['Páginas', '≈' + pg], ['Palabras', n(w.length)], ['Caracteres con espacios', n(t.replace(/\n/g, '').length)], ['Caracteres sin espacios', n(t.replace(/\s/g, '').length)], ['Párrafos', n([...ed.querySelectorAll('p,li,h1,h2,h3,blockquote')].filter(b => b.textContent.trim()).length)], ['Oraciones', n((t.match(/[^.!?\n]+[.!?]+(?=\s|$)/g) || []).length)], ['Notas al pie', n(ed.querySelectorAll('.nota').length)], ['Tiempo de lectura', min(w.length / 220)], ['Leído en voz alta', min(w.length / 140)]];
  if (rango && !rango.collapsed) f.unshift(['Palabras seleccionadas', n((rango.toString().match(/[\p{L}\p{N}]+/gu) || []).length)]);
  panel('Estadísticas', '<dl class="datos">' + f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + '</dl>');
}

/* Modo lectura y lectura en voz alta */
function barrita(h) { const c = $('#cambio'); c.innerHTML = h; c.hidden = false; }
function lectura(si = !document.body.classList.contains('lectura')) { document.body.classList.toggle('lectura', si); ed.contentEditable = String(!si && !cerradoD()); if (si) { ed.blur(); barrita('<button data-a="lectura">✕ Salir de lectura</button><button data-a="voz">🔊 Escuchar</button>'); } else { calla(); $('#cambio').hidden = true; } }
let hablando = false; const calla = () => { hablando = false; if (window.speechSynthesis) speechSynthesis.cancel(); resalta('voz', []); };
function voz() {
  if (hablando) { calla(); return document.body.classList.contains('lectura') ? lectura(true) : void ($('#cambio').hidden = true); } if (!window.speechSynthesis) return avisa('Este dispositivo no puede leer en voz alta');
  const todosB = [...ed.querySelectorAll('p,h1,h2,h3,li,blockquote')].filter(b => b.textContent.trim() && ![...b.children].some(k => /^(P|UL|OL)$/.test(k.nodeName))), ss = rango && !rango.collapsed ? bloquesSel() : null, ini = bloqueDe(rango ? nodoIni() : ed), l = ss && ss.length ? ss : todosB.slice(Math.max(0, ini && !document.body.classList.contains('lectura') ? todosB.indexOf(ini) : 0)); if (!l.length) return avisa('No hay texto para leer');
  const vs = speechSynthesis.getVoices(), vz = vs.find(v => /^es[-_]CR/i.test(v.lang)) || vs.find(v => /^es[-_](MX|US|419)/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)), frases = l.flatMap(b => { const c = b.cloneNode(true); c.querySelectorAll('del').forEach(x => x.remove()); return (c.textContent.replace(/_{3,}/g, ' ').match(/[^.;:!?]{1,220}(?:[.;:!?]+|\s|$)|[^.;:!?]{1,220}/g) || []).map(t => [b, t.trim()]); }).filter(x => /[\p{L}\p{N}]/u.test(x[1])); let i = 0;
  hablando = true; if (!document.body.classList.contains('lectura')) ed.blur(); barrita('<button data-a="voz">⏹ Detener lectura</button>'); let ant = null;
  const sigue = () => { if (!hablando) return; if (i >= frases.length) return voz(); const [b, t] = frases[i++], u = new SpeechSynthesisUtterance(t); u.lang = vz ? vz.lang : 'es-CR'; if (vz) u.voice = vz; if (b !== ant && b.isConnected) { ant = b; const r = document.createRange(); r.selectNodeContents(b); resalta('voz', [r]); b.scrollIntoView({ block: 'center' }); } u.onend = sigue; u.onerror = e => { if (hablando && !/cancel|interrupt/.test(e.error)) { voz(); avisa('No se pudo leer en voz alta'); } }; voz.u = u; speechSynthesis.speak(u); }; sigue();
}
addEventListener('pagehide', calla);

/* Exportar a otros formatos */
function aMd(bs) {
  const q = s => s.replace(/([\\*_`[\]])/g, '\\$1'), run = r => { if (r.img) return '![imagen](' + r.img + ')'; if (r.nota) return `[^${nt.push(r.nota)}]`; let x = q(r.x).replace(/\n/g, '  \n'); const m = /^(\s*)([^]*?)(\s*)$/.exec(x), k = (r.b ? '**' : '') + (r.i ? '*' : ''); if (m[2]) { x = m[1] + k + (r.s ? '~~' : '') + m[2] + (r.s ? '~~' : '') + [...k].reverse().join('') + m[3]; if (r.link) x = `[${x}](${r.link})`; } return x; }, nt = [], T = { h1: '# ', h2: '## ', h3: '### ', cita: '> ' };
  let o = '', L = false; for (const b of bs) { if (b.indice) continue; const li = b.t === 'p' && b.lista; if (L && !li) o += '\n'; L = !!li;
    if (b.t === 'tabla') { const f = b.filas.map(r => '| ' + r.map(c => c.bloques.map(x => x.t === 'p' ? x.runs.map(run).join('') : '').join(' ').replace(/\s*\n/g, ' ').replace(/\|/g, '\\|')).join(' | ') + ' |'); f.splice(1, 0, '|' + ' --- |'.repeat(b.filas[0].length)); o += f.join('\n') + '\n\n'; } else if (b.linea) o += '---\n\n'; else if (li) o += '   '.repeat(b.lista.nivel) + (b.lista.tipo === 'ol' ? '1. ' : '- ') + b.runs.map(run).join('') + '\n'; else { const x = b.runs.map(run).join('').trim(); if (x) o += (T[b.estilo] || '') + x + '\n\n'; } }
  return o.trim() + '\n' + nt.map((t, i) => `\n[^${i + 1}]: ${t.replace(/\n/g, ' ')}\n`).join('');
}
/* Fuera del editor no hay quien mida: la última tabulación con relleno se estira sola */
function tabHTML(h) { const d = new DOMParser().parseFromString(h, 'text/html'); d.querySelectorAll('.tab').forEach(t => { const b = t.closest('p,li,h1,h2,h3,blockquote'), l = b && leeTabs(b.dataset.tabs).pop(); if (l && l.l && t.parentNode === b && b.querySelectorAll('.tab').length === 1) { b.style.display = 'flex'; t.setAttribute('style', `flex:1;border-bottom:1px ${l.l === '.' ? 'dotted' : l.l === '-' ? 'dashed' : 'solid'};margin:0 4px 4px`); t.textContent = ''; } else t.replaceWith(l && l.l ? ' ' + l.l.repeat(12) + ' ' : '\u2003'); }); d.querySelectorAll('[data-tabs]').forEach(x => x.removeAttribute('data-tabs')); d.querySelectorAll('.tab').forEach(x => { x.removeAttribute('contenteditable'); x.removeAttribute('class'); }); return d.body.innerHTML; }
function otros() {
  const c = panel('Exportar a otro formato', '<button class="fila" data-x="txt"><span>Texto (.txt)<small>Solo las palabras, sin formato</small></span></button><button class="fila" data-x="html"><span>Página web (.html)</span></button><button class="fila" data-x="md"><span>Markdown (.md)</span></button><button class="fila" data-x="epub"><span>Libro electrónico (.epub)<small>Para leer en el teléfono</small></span></button>');
  c.querySelectorAll('[data-x]').forEach(b => b.onclick = () => final(() => { cerrar(); if (b.dataset.x === 'epub') return epub(); const bs = Modelo.resolver(Modelo.leer(ed), true), k = b.dataset.x, a = doc.aj; let n = 0; const notas = [...ed.querySelectorAll('.nota')].filter(x => !x.closest('del')).map(x => x.dataset.nota); /* aquí no hay hojas: todas van al final */
    const t = k === 'txt' ? Modelo.texto(bs.filter(x => !x.indice)).replace(/\n/g, '\r\n') : k === 'md' ? aMd(bs) : `<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(nombre())}</title><style>body{max-width:42em;margin:2em auto;padding:0 1em;font:${a.tam}pt/${a.interlineado * 1.15} '${esc(a.fuente)}',serif}${cssEst(a).replace(/#editor /g, '')}table{border-collapse:collapse;width:100%}td,th{border:1px solid #808080;padding:4pt 6pt;vertical-align:top}.sin-borde td{border:0}img{max-width:100%;height:auto}</style></head><body>${tabHTML(Modelo.html(bs)).replace(/<div class="indice"[^>]*><\/div>/g, '').replace(/<sup class="nota"[^>]*><\/sup>/g, () => `<sup>${++n}</sup>`)}${notas.length ? '<hr>' + notas.map((x, i) => `<p><sup>${i + 1}</sup> ${esc(x)}</p>`).join('') : ''}</body></html>`;
    entrega(aB64((k === 'txt' ? '\ufeff' : '') + t), nombre() + '.' + k, { txt: 'text/plain', html: 'text/html', md: 'text/markdown' }[k]); }));
}
function atajos() { panel('Atajos de teclado', '<p class="nota">Con teclado de computadora o Bluetooth. En Mac y iPhone usá ⌘ en vez de Ctrl.</p><dl class="datos">' + [['Negrita, cursiva, subrayado', 'Ctrl + B, I, U'], ['Deshacer / rehacer', 'Ctrl + Z / Y'], ['Buscar', 'Ctrl + F'], ['Insertar enlace', 'Ctrl + K'], ['Guardar', 'Ctrl + S'], ['PDF o imprimir', 'Ctrl + P'], ['Izquierda, centro, derecha, justificar', 'Ctrl + L, E, R, J'], ['Título, subtítulo, título 3', 'Ctrl + Alt + 1, 2, 3'], ['Párrafo normal', 'Ctrl + Alt + 0'], ['Nota al pie', 'Ctrl + Alt + F'], ['Salto de página', 'Ctrl + Enter'], ['Letra más grande / pequeña', 'Ctrl + Mayús + > / <'], ['Borrar formato', 'Ctrl + espacio'], ['Sangría', 'Tab / Mayús + Tab']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + '</dl>'); }
ed.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey)) return; const k = e.code; if (!e.altKey && !e.shiftKey && k === 'KeyK') { e.preventDefault(); editaEnlace(); } else if (e.altKey && /^Digit[0-3]$/.test(k)) { e.preventDefault(); cmd('formatBlock', ['P', 'H1', 'H2', 'H3'][k[5]]); } else if (e.altKey && k === 'KeyF') { e.preventDefault(); editaNota(); } });

Object.assign(A, { buscar, enlace: () => editaEnlace(), notaPie: () => editaNota(), notaFin: () => editaNota(null, 1), irA, simbolos, versiones, estadisticas, lectura: () => lectura(), voz, otros, atajos, colorCelda, masAncho: () => anchoCol(6), menosAncho: () => anchoCol(-6),
  linea: () => insertaBloque('<hr><p><br></p>'), indice: () => { if (ed.querySelector('.indice:not([data-in])')) return avisa('El documento ya tiene un índice'); insertaBloque('<div class="indice" contenteditable="false"></div><p><br></p>'); pintaIndice(); if (!titulos().length) avisa('Poné títulos con el estilo Título o Subtítulo y saldrán en el índice'); }, quitaIndice: () => opera(() => ed.querySelectorAll('.indice').forEach(x => x.remove())) });
