/* ---------- índice de figuras y tablas; leyes y sentencias citadas ----------
   Son índices como el de títulos (.indice), con data-in: "c:Figura" para un tipo de número, "l" para lo citado. Se arman solos. */
const claveI = d => d.dataset.in || '', RE_NL = /(?:n(?:úmero|[.°º]+(?:\s*[°º])?|o\.?|ro\.?)|#)\s*/i.source;
const contarI = t => entradasC(t).length;
function entradasC(t) { return [...ed.querySelectorAll('[data-cp]')].filter(e => e.dataset.cp.split(':')[0] === t && !e.closest('del,[data-tc=del]')).map(e => ({ n: 1, t: (e.closest('p,h1,h2,h3,li,blockquote') || e).innerText.replace(/\s+/g, ' ').trim(), p: paginaDe(e) || undefined })); }
/* Citas: [grupo, expresión, cómo se escribe]. Un código y su número de ley cuentan como lo mismo */
const mayus1 = s => s[0].toUpperCase() + s.slice(1), G_L = ['Constitución y convenios', 'Códigos y leyes', 'Reglamentos y decretos', 'Sentencias y resoluciones'];
const CITA_L = [
  [0, /Constitución Política/gi, () => 'Constitución Política'],
  [0, /(?:Convención|Convenio|Pacto|Declaración) (?:Americana|Interamericana|Internacional|Universal|de|sobre|N\.?º? ?\d+)[^.,;:()\n]{0,90}/g, m => m[0].trim()],
  [1, new RegExp(`\\bley(?:es)?\\s+(?:${RE_NL})?(\\d{1,2}\\.?\\d{3}|\\d{1,4})(?!\\d)(?!\\s*(?:%|colones))`, 'gi'), m => { const n = m[1].replace('.', ''), x = LEYES.find(l => l[1] === 'Ley ' + n); return x ? `${x[0]}, ${x[1]}` : 'Ley ' + n; }],
  [2, new RegExp(`\\bdecretos?(?: ejecutivos?)?\\s+(?:${RE_NL})?(\\d{3,6}(?:-[A-Z]{1,8}(?:-[A-Z]{1,8})*)?)`, 'gi'), m => 'Decreto Ejecutivo ' + m[1].toUpperCase()],
  [2, /\bReglamento (?:a la|al|de la|del|de|sobre|para) [^.,;:()\n]{3,90}/g, m => m[0].trim()],
  [3, new RegExp(`\\b(votos?|sentencias?|resoluci(?:ón|ones)|fallos?)\\s+(?:de la Sala [\\p{L}]+\\s+)?(?:${RE_NL})?(\\d{1,6}\\s?-\\s?(?:\\d{4}|\\d{2})(?:-\\d{1,3})?|\\d{4}\\s?-\\s?\\d{2,6})(?![\\d-])`, 'giu'), m => `${mayus1(m[1].toLowerCase().replace(/ones$/, 'ón').replace(/s$/, ''))} ${m[2].replace(/\s/g, '')}`]
];
function citasEn(t) { const o = []; for (const [g, re, f] of CITA_L) for (const m of t.matchAll(re)) o.push([g, f(m).replace(/\s+/g, ' ')]); const M = t.toLowerCase(); for (const [n, l] of LEYES) { let i = M.indexOf(n.toLowerCase()); while (i >= 0) { const an = M.slice(Math.max(0, i - 40), i); if (!/reglamento (a|al|de|del) (la )?$/.test(an) && !(/^\p{L}/u.test(M.slice(i + n.length)))) { o.push([1, `${n}, ${l}`]); break; } i = M.indexOf(n.toLowerCase(), i + 1); } } return o; }
function entradasL() {
  const R = new Map(), B = [...ed.querySelectorAll('p,h1,h2,h3,li,blockquote')].filter(b => !b.closest('.indice') && ![...b.children].some(k => /^(P|H[1-3]|BLOCKQUOTE|LI)$/.test(k.nodeName)));
  for (const b of B) { const c = b.cloneNode(true); c.querySelectorAll('del,[data-tc=del],ul,ol').forEach(x => x.remove()); const t = c.textContent + ' ' + [...c.querySelectorAll('.nota')].map(n => n.dataset.nota || '').join(' '); if (!/ley|código|constituci|conven|pacto|declaraci|decreto|reglamento|voto|sentencia|resoluci|fallo/i.test(t)) continue; const q = citasEn(t); if (!q.length) continue; const p = paginaDe(b); for (const [g, n] of q) { const k = g + norL(n); if (!R.has(k)) R.set(k, { g, t: n, P: new Set() }); if (p) R.get(k).P.add(p); } }
  const o = []; G_L.forEach((n, g) => { const l = [...R.values()].filter(x => x.g === g).sort((a, b) => a.t.localeCompare(b.t, 'es', { numeric: true })); if (l.length) o.push({ n: 1, t: n, g: 1 }, ...l.map(x => ({ n: 2, t: x.t, p: [...x.P].sort((a, b) => a - b).join(', ') || undefined }))); }); return o;
}
const deClaveI = k => k === '' ? entradas() : k === 'l' ? entradasL() : entradasC(k.slice(2)), todosI = () => Object.fromEntries([...new Set([...ed.querySelectorAll('.indice')].map(claveI))].map(k => [k, deClaveI(k)]));
const vacioI = k => k === '' ? 'Aquí saldrá el índice cuando el documento tenga títulos o subtítulos.' : k === 'l' ? 'Aquí saldrán las leyes, decretos y sentencias que cités.' : `Aquí saldrán cuando pongás un número de ${esc(k.slice(2).toLowerCase())}.`;
function indices() {
  const T = [...new Set(['Figura', 'Tabla', ...[...ed.querySelectorAll('[data-cp]')].map(e => e.dataset.cp.split(':')[0])])], hay = k => [...ed.querySelectorAll('.indice')].find(d => claveI(d) === k), n = entradasL().filter(x => !x.g).length, pl = t => t === 'Figura' ? 'figuras' : t === 'Tabla' ? 'tablas' : t.toLowerCase(), O = [['', 'Índice de títulos', `${titulos().length} en el documento`], ...T.map(t => ['c:' + t, 'Índice de ' + pl(t), contarI(t) ? `${contarI(t)} con número` : 'Se numeran en Insertar → Número de figura']), ['l', 'Leyes y sentencias citadas', n ? `Encontré ${n}` : 'Las busca en el texto y en las notas']];
  const g = rango && rango.cloneRange(), c = panel('Índices', '<p class="nota">Salen donde está el cursor y se actualizan solos.</p>' + O.map(([k, t, s], i) => `<button class="fila" data-i="${i}"><span>${hay(k) ? '✓ ' : ''}${esc(t)}<small>${hay(k) ? 'Ya está. Tocá para quitarlo' : esc(s)}</small></span></button>`).join('') + '<p class="nota" style="margin-top:10px">Revisá la lista de leyes y sentencias antes de presentar el escrito: reconoce las formas comunes de citar, no todas.</p>');
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const [k, t] = O[b.dataset.i], d = hay(k); cerrar(); if (cerradoD()) return avisaC(); if (d) { opera(() => d.remove()); pinta(); return avisa('Índice quitado'); } rango = g; insertaBloque(`${k ? `<p><b>${esc(t)}</b></p>` : ''}<div class="indice"${k ? ` data-in="${esc(k)}"` : ''} contenteditable="false"></div><p><br></p>`); pinta(); });
}
Object.assign(A, { indices });
