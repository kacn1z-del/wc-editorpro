/* ---------- regla: márgenes y sangrías con el mouse, como en Word ---------- */
const MARG = [['Normal (2,54 cm)', [1, 1, 1, 1]], ['Estrecho (1,27 cm)', [.5, .5, .5, .5]], ['Moderado', [1, .75, 1, .75]], ['Ancho', [1, 2, 1, 2]]], cm = x => String(Math.round(x * 254) / 100).replace('.', ',');
function regla() {
  let r = $('#regla'); if (movil || tel() || hojas.imp || gusto.regla === false) { if (r) r.remove(); return; }
  if (!r) { r = document.createElement('div'); r.id = 'regla'; r.setAttribute('aria-label', 'Regla'); $('#hoja').before(r); r.addEventListener('pointerdown', arrastra); r.addEventListener('keydown', tecla); }
  const w = medE(rango && rango.startContainer)[0], z = $('#hoja').getBoundingClientRect().width / anchoHoja.w, W = w * z, [, md, , mi] = Docx.margenes(doc.aj), c = z / 2.54; r.style.width = W + 'px'; r.z = z; r.off = (anchoHoja.w - w) / 2 * z;
  let h = `<div class="bl" style="left:${mi * z}px;right:${md * z}px"></div>`; for (let k = Math.ceil(-mi * 2.54); k < (w - mi) * 2.54; k++) { const x = mi * z + k * c; if (x < 8 || x > W - 8) continue; h += k ? `<i style="left:${x}px">${Math.abs(k)}</i>` : ''; if (x + c / 2 < W - 8) h += `<i class="t" style="left:${x + c / 2}px"></i>`; }
  const b = (k, n, x) => `<button class="${k}" data-h="${k === 'mg' ? (n[7] === 'i' ? 'mi' : 'md') : k}" title="${n}" aria-label="${n}" style="left:${x}px"></button>`; h += b('mg', 'Margen izquierdo', mi * z) + b('mg', 'Margen derecho', W - md * z);
  const s = sangriaDe(); if (s) h += b('pr', 'Sangría de primera línea', (mi + s[0] + s[1]) * z) + b('fr', 'Sangría de las demás líneas', (mi + s[0]) * z) + b('iz', 'Sangría izquierda', (mi + s[0]) * z);
  const bt = rango && ed.contains(rango.startContainer) && bloqueDe(rango.startContainer); if (bt && !bt.closest('table,.cols')) leeTabs(bt.dataset.tabs).forEach((t, i) => h += `<button class="tb" data-h="t${i}" title="Tabulación. Arrastrala para moverla" aria-label="Tabulación ${i + 1}" style="left:${(mi + t.p / 72) * z}px">${{ l: '└', r: '┘', c: '┴', d: '┴' }[t.a]}</button>`);
  if (r.h !== h) { const f = r.contains(document.activeElement) && document.activeElement.dataset.h; r.innerHTML = r.h = h; if (f) { const q = r.querySelector(`[data-h=${f}]`); if (q) q.focus(); } }
}
/* Sangría izquierda y de primera línea del párrafo actual, en pulgadas */
function sangriaDe() { const n = rango && ed.contains(rango.startContainer) && bloqueDe(rango.startContainer); if (!n || !/^(P|H[1-6])$/.test(n.nodeName) || n.closest('table,.cols,li')) return null; const c = getComputedStyle(n); return [(parseFloat(c.marginLeft) || 0) / 96, (parseFloat(c.textIndent) || 0) / 96]; }
function ponRegla(k, x) {
  if (cerradoD()) return avisaC(); const w = medE(rango && rango.startContainer)[0], m = Docx.margenes(doc.aj).slice(), en = doc.aj.enc || 0, q = v => Math.round(v * 2.54 * 4) / 4 / 2.54, r3 = v => Math.round(v * 1000) / 1000;
  if (k === 'mi' || k === 'md') { const i = k === 'mi' ? 3 : 1, v = Math.min(w - m[4 - i] - 1, 4, Math.max(.2, k === 'mi' ? q(x) : q(w - x))); if (Math.abs(v - m[i]) < .004) return regla(); m[i] = r3(v); m[3] = r3(Math.max(0, m[3] - en)); doc.aj = { ...doc.aj, margen: m[3], mar: m.every(y => y === m[3]) ? null : m }; aplica(); pinta(); marca(); return; }
  if (k[0] === 't') { const p = Math.max(5, Math.min((w - m[1] - m[3]) * 72, Math.round(q(x - m[3]) * 144) / 2)); enParrafos(b => { const T = leeTabs(b.dataset.tabs); if (T[k[1]]) { T[k[1]].p = p; ponTabs(b, T); } }); pinta(); return regla(); }
  const s = sangriaDe(); if (!s) return; const util = w - m[1] - m[3] - .5; let v = Math.min(util, Math.max(0, q(x - m[3]))), [iz, pr] = s; if (k === 'pr') pr = v - iz; else if (k === 'fr') { pr = iz + pr - v; iz = v; } else { iz = v; if (iz + pr < 0) pr = -iz; }
  if (Math.abs(iz - s[0]) + Math.abs(pr - s[1]) < .004) return regla();
  enParrafos(b => { if (b.closest('table,.cols,li')) return; b.style.marginLeft = iz > .004 ? +(Math.round(iz * 40) / 40 * 96).toFixed(1) + 'px' : ''; b.style.textIndent = Math.abs(pr) > .004 ? Math.round(pr * 144) / 2 + 'pt' : ''; if (!b.getAttribute('style')) b.removeAttribute('style'); }); regla();
}
function arrastra(e) {
  const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const r = $('#regla'), k = b.dataset.h, z = r.z, g = document.createElement('div'), H = $('#hoja'), esc = H.getBoundingClientRect().width / (H.offsetWidth || 1), y0 = e.clientX, l0 = parseFloat(b.style.left); g.id = 'guia'; H.append(g); let x = null;
  const mueve = v => { if (x === null && Math.abs(v.clientX - y0) < 3) return; x = Math.max(0, Math.min(r.offsetWidth, l0 + v.clientX - y0)); b.style.left = x + 'px'; g.style.left = (x + r.off) / (Math.abs(esc - 1) < .001 ? parseFloat(H.style.zoom) || 1 : esc) + 'px'; }, suelta = () => { removeEventListener('pointermove', mueve); removeEventListener('pointerup', suelta); removeEventListener('pointercancel', suelta); g.remove(); r.h = ''; if (x === null) return regla(); ponRegla(k, x / z); };
  addEventListener('pointermove', mueve); addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
}
function tecla(e) { const b = e.target.closest('button'), d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!b || !d) return; e.preventDefault(); const r = $('#regla'), k = b.dataset.h; ponRegla(k, parseFloat(b.style.left) / r.z + d / 4 / 2.54); const q = $('#regla') && $('#regla').querySelector(`[data-h=${k}]`); if (q) q.focus(); }
let tRe; document.addEventListener('selectionchange', () => { clearTimeout(tRe); tRe = setTimeout(() => { if ($('#regla') && !$('#guia')) regla(); }, 60); });
A.regla = () => { gusto.regla = gusto.regla === false; conf(); regla(); };
