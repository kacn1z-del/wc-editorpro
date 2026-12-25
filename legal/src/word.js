/* ---------- más como Word: hojas que parten el texto, numeración, estilos y autocorrección ----------
   Se inserta dentro de app.js. */

/* Hojas: una columna de "flotantes" al lado del texto reserva los márgenes entre página y página, y el navegador
   acomoda las líneas alrededor. Así un párrafo se parte entre hojas sin tocar el documento. */
const sinGiro = () => [...ed.children].flatMap(e => e.classList.contains('giro') ? [...e.children] : [e]), topes = () => sinGiro().flatMap(e => e.classList.contains('cols') ? [...e.children] : [e]);
function hojas() {
  let st = $('#saltos'), capa = $('#capa'), cor = $('#cortes'), fr = $('#frente');
  if (!st) { st = document.createElement('style'); st.id = 'saltos'; document.head.append(st); [capa, cor, fr] = ['capa', 'cortes', 'frente'].map(i => { const d = document.createElement('div'); d.id = i; d.setAttribute('aria-hidden', 'true'); return d; }); $('#hoja').prepend(capa); ed.before(cor); $('#hoja').append(fr); }
  if (movil) { st.textContent = ''; capa.innerHTML = cor.innerHTML = fr.innerHTML = ''; hojas.n = 0; hojas.ult = null; $('#hoja').style.minHeight = ''; return; }
  const a = doc.aj, [w, h] = Docx.medidas(a).map(x => x * 96), [mt, , mb] = Docx.margenes(a).map(x => x * 96), G = hojas.imp ? 0 : 18, mesa = $('#mesa'), sc = mesa.scrollTop, B = sinGiro(), mix = giradas(), [, mr, , ml] = Docx.margenes(a).map(x => x * 96); anchoHoja(); const WM = anchoHoja.w * 96;
  const pos = new Map(), nivel = new Map([...ed.children].map((e, i) => [e, i + 1])); { let n = 0; for (const e of ed.children) { n++; if (e.classList.contains('giro')) [...e.children].forEach((x, j) => pos.set(x, `${n})>:nth-child(${j + 1}`)); else pos.set(e, n); } }
  /* Cada hoja puede ir en la posición del documento o girada. secc: desde qué hoja rige cada posición; T: dónde empieza cada hoja */
  let secc = [[0, false]], T = [0]; const rot = new Map(); { let u = false; for (const e of B) { const g = e.parentNode !== ed && e.parentNode; u = g ? mix && (g.dataset.o === 'h') !== !!a.horiz : e.classList.contains('finales') ? u : false; rot.set(e, u); } }
  const gir = p => { if (!mix) return false; let r = false; for (const [d, v] of secc) if (d <= p) r = v; return r; }, an = p => gir(p) ? h : w, al = p => gir(p) ? w : h, ut = p => al(p) - mt - mb, des = p => a.libro && p % 2 && !gir(p) ? ml - mr : 0, xo = p => (WM - an(p)) / 2 + des(p), tp = p => { if (!mix) return p * (h + G); while (T.length <= p) T.push(T[T.length - 1] + al(T.length - 1) + G); return T[p]; };
  const ini = p => tp(p) + mt, pag = y => { if (!mix) return Math.max(0, Math.floor(y / (h + G))); let p = 0; while (y >= tp(p + 1) && p < 5e3) p++; return p; }, k = $('#hoja').getBoundingClientRect().width / WM, Y0 = () => $('#hoja').getBoundingClientRect().top;
  const caja = (e, y0) => { const r = e.getBoundingClientRect(); return [(r.top - y0) / k, (r.bottom - y0) / k]; };
  // primera y última línea reales; la caja de un párrafo puede empezar en el margen aunque su texto ya esté en la otra hoja
  const lineas = (e, y0) => { if (e.nodeName === 'TABLE' || e.classList.contains('cols')) return caja(e, y0); const r = document.createRange(); r.selectNodeContents(e); const l = [...r.getClientRects()].filter(q => q.height); return l.length ? [(l[0].top - y0) / k, (l[l.length - 1].bottom - y0) / k] : caja(e, y0); };
  /* Renglones de un párrafo: [arriba, abajo] de cada uno. En una lista, sin los de sus listas internas */
  const renglones = (e, y0) => { const r = document.createRange(); r.selectNodeContents(e); const s = e.nodeName === 'LI' && [...e.children].find(x => /^[UO]L$/.test(x.nodeName)); if (s) r.setEndBefore(s); const o = []; for (const q of [...r.getClientRects()].sort((x, z) => x.top - z.top)) { if (!q.height) continue; const a = (q.top - y0) / k, b = (q.bottom - y0) / k, u = o[o.length - 1]; if (u && (a + b) / 2 < u[1] && (a + b) / 2 > u[0] || u && (u[0] + u[1]) / 2 > a && (u[0] + u[1]) / 2 < b) { u[0] = Math.min(u[0], a); u[1] = Math.max(u[1], b); } else o.push([a, b]); } return o; };
  /* Si con los ajustes de la vez pasada todo quedó en el mismo lugar, no hace falta acomodar de nuevo */
  const foto2 = () => { const t = Y0(), q = []; for (const e of B) { q.push(e.nodeName + e.className); for (const x of [e, ...(e.nodeName === 'TABLE' ? e.rows : e.querySelectorAll('li,.nota'))]) { const r = x.getBoundingClientRect(); q.push(Math.round((r.top - t) / k * 2), Math.round((r.bottom - t) / k * 2)); } if (e.nodeName === 'TABLE') { q.push(...[...e.querySelectorAll('.nota')].map(n => Math.round((n.getBoundingClientRect().top - t) / k))); if (e.classList.contains('cab')) q.push(e.rows[0] ? e.rows[0].innerHTML : '', e.rows[0] && Math.max(...[...e.rows[0].cells].map(c => c.rowSpan)) > 1 ? e.innerHTML : ''); } } return q.join(); }, firmaH = [JSON.stringify(a), G, mix, B.map(e => +rot.get(e)).join(''), $('#notas').innerHTML, B.map(e => e.dataset.sec || '').join(''), firmaCE(a)].join('|');
  if (!ed.querySelector(Q_FL) && hojas.ult && hojas.ult.s === st.textContent && hojas.ult.f === firmaH && hojas.ult.g === foto2()) return;
  let cruces, y0, N, libres, cabs, FL = { reglas: [], alto: new Map(), hueco: new Map() };
  /* R: alto reservado al pie de cada hoja para sus notas */
  const acomodaH = R => {
    /* Lo que todavía no toca se deja oculto: cada ajuste acomoda solo lo que está a la vista */
    let lim = 1e9; const alto1 = e => { let x = e; while (x.parentNode !== ed) x = x.parentNode; return nivel.get(x); }, V = [], dondeS = new Map(); secc = [[0, !!rot.get(B[0])]]; T = [0]; cabs = []; const fin = p => tp(p) + al(p) - mb - (R[p] || 0) - (V[p] || 0), reglas = [], hechos = new Map(); libres = new Set(); cruces = new Map();
    const mm = mix ? `;margin-left:${(w - WM) / 2}px` : '', floats = n => cor.innerHTML = Array.from({ length: n }, (_, i) => `<i style="height:${ut(i) - (R[i] || 0) - (V[i] || 0)}px${mm}"></i><b style="height:${mt + mb + G + (R[i] || 0) + (V[i] || 0)}px${libres.has(i) ? ';width:0' : mix ? `;width:${WM - ml - mr}px` : ''}${mm}"></b>`).join('');
    const pone = () => st.textContent = `@media ${hojas.imp ? 'all' : 'screen'}{${mix ? `#editor>.giro[data-o=${a.horiz ? 'v' : 'h'}]{margin:0 ${(w - h) / 2}px}` : ''}${FL.reglas.join('')}${reglas.join('')}${lim < 1e9 ? `#editor>:nth-child(n+${lim}){display:none!important}` : ''}}`, sel = e => `#editor>:nth-child(${pos.get(e)})`;
    pone(); cor.innerHTML = ''; N = Math.ceil(ed.offsetHeight * 1.4 / ((mix ? Math.min(w, h) : h) - mt - mb)) + ed.querySelectorAll('.giro').length * 2 + ed.querySelectorAll('.salto').length + B.length / 20 + R.filter(Boolean).length + 4 | 0; floats(N); if (nivel.size > 60) { lim = 41; pone(); } y0 = Y0(); let vueltas = 0;
    for (let i = 0; i < B.length && vueltas < 600; i++) {
      if (lim < 1e9 && alto1(B[i]) + 6 > lim) { lim = alto1(B[i]) + 40; if (lim > nivel.size) lim = 1e9; pone(); y0 = Y0(); }
      const e = B[i], pb = i ? Math.max(mt, caja(B[i - 1], y0)[1]) : mt, regla = v => { hechos.set(e, (hechos.get(e) || 0) + 1); reglas.push(`${sel(e)}{margin-top:${v.toFixed(1)}px!important}`); pone(); y0 = Y0(); vueltas++; };
      /* Cambia la posición de la hoja: empieza una hoja nueva */
      const nueva = i && rot.get(e) !== rot.get(B[i - 1]); if (nueva) { const q = pag(lineas(B[i - 1], y0)[1] - 1) + 1; if (dondeS.get(e) !== q) { dondeS.set(e, q); secc = secc.filter(s => s[2] !== e && s[0] < q); secc.push([q, rot.get(e), e]); T.length = Math.min(T.length, q + 1); floats(N); const c = e.parentNode !== ed && !e.previousElementSibling, v = `{margin-top:${(ini(q) - pb).toFixed(1)}px!important}`; /* el margen va en la caja: Chrome no lo aplica si lo primero de adentro es una tabla */ reglas.push(c ? `${sel(e).replace(/>[^>]*$/, '')}${v}${sel(e)}{margin-top:0!important}` : sel(e) + v); pone(); y0 = Y0(); vueltas++; } }
      const arr = nueva ? ini(dondeS.get(e)) : pb;
      if (nueva && e.classList.contains('salto')) continue; else if (e.classList.contains('salto') && i) { const meta = ini(pag(lineas(B[i - 1], y0)[1] - 1) + 1); if (caja(e, y0)[0] < meta - 1 && !hechos.has(e)) regla(meta - pb); }
      else if ((/^H[1-6]$/.test(e.nodeName) || e.classList.contains('sig')) && !/^(TABLE|DIV)$/.test(e.nodeName) && B[i + 1] && !hechos.has(e) && pag(caja(e, y0)[1] - 2) === pag(lineas(e, y0)[0])) {
        const l = lineas(e, y0), p = pag(l[0]), s = B[i + 1], q = s.nodeName === 'TABLE' ? (() => { const c = caja(s, y0), f = s.rows[0] ? s.rows[0].getBoundingClientRect().height / k : 0; return l[1] + 8 + f > fin(p) ? p + 1 : c[0] < l[1] ? p : p; })() : s.classList.contains('cols') ? (l[1] + 50 > fin(p) ? p + 1 : p) : pag(lineas(s, y0)[0]);
        if (q > p && l[0] > ini(p) + 30) { regla(ini(p + 1) - pb); if (i) i -= 2; if (i < -1) i = -1; continue; }
      } else if (e.nodeName === 'TABLE' && !hechos.has(e)) {
        const F = [...e.rows].map(r => r.getBoundingClientRect().height / k), alto = F.reduce((x, y) => x + y, 0); let y = nueva ? arr : pb + (i ? 10.7 : 0), p = pag(y); if (y >= fin(p)) { p++; y = ini(p); }
        if (y + alto <= fin(p) + 1) continue; hechos.set(e, 1);
        if (y + (F[0] || 0) > fin(p) && y > ini(p) + 12) { p++; reglas.push(`${sel(e)}{margin-top:${(ini(p) - pb).toFixed(1)}px!important}`); y = ini(p); }
        const nc = e.classList.contains('cab') ? Math.max(1, ...[...e.rows[0].cells].map(c => c.rowSpan)) : 0, hc = F.slice(0, nc).reduce((x, y) => x + y, 0), rep = nc && nc < F.length && hc < ut(p) / 3;
        F.forEach((f, j) => { if (y + f > fin(p) + 1 && y > ini(p) + 12) { libres.add(p); cruces.set(p, [y, !e.classList.contains('sin-borde')]); const x = ini(p + 1) - y + (rep && j >= nc ? hc : 0); if (rep && j >= nc) cabs.push([e, nc, p + 1, F]); reglas.push(`${sel(e)}>tbody>tr:nth-child(${j + 1})>*{padding-top:${(x + 5.3).toFixed(1)}px!important}`); y += x; p++; } y += f; while (y > fin(p) + 1) { libres.add(p); p++; } });
        floats(N); pone(); y0 = Y0(); vueltas++;
      } else if (e.classList.contains('cols') && !hechos.has(e)) {
        /* Columnas: si no caben en la hoja, se cortan entre párrafos y siguen arriba en la próxima */
        hechos.set(e, 1); const C = [...e.children], n = +e.dataset.n || 2, alto = c => [...c.getClientRects()].reduce((x, r) => x + r.height, 0) / k; if (!C.length) continue;
        let p = pag(arr), y = arr; if (y > fin(p) - 64) { p++; y = ini(p); reglas.push(`${sel(e)}{margin-top:${(y - pb).toFixed(1)}px!important}`); } const p0 = p, L0 = new Set(libres); for (let x = p; x < N; x++) libres.add(x); /* mientras se mide, ningún margen la empuja */ floats(N); pone(); y0 = Y0();
        const H = C.map(alto), abajo = (x, z) => Math.max(...C.slice(x, z).flatMap(c => [...c.getClientRects()].map(r => (r.bottom - y0) / k))); let j0 = 0;
        for (let v = 0; v < 80; v++) {
          vueltas++; if (abajo(j0, C.length) <= fin(p) + 1) break; let j = j0 + 1, s = H[j0]; while (j < C.length - 1 && (s + H[j]) / n <= fin(p) - y) s += H[j++]; if (j >= C.length) break;
          const R0 = reglas.length, corte = (j, x) => { reglas.length = R0; reglas.push(`${sel(e)}>:nth-child(${j + 1})::before{content:"";display:block;column-span:all;-webkit-column-span:all;height:${Math.max(0, x).toFixed(1)}px}`); pone(); y0 = Y0(); };
          corte(j, 0); while (j > j0 + 1 && abajo(j0, j) > fin(p) + 1) corte(--j, 0);
          const x = ini(p + 1) - abajo(j0, j); corte(j, x); const t = document.createRange(); t.selectNodeContents(C[j]); const q = t.getClientRects()[0], d = q ? (q.top - y0) / k - ini(p + 1) : 0; if (d > 1.5 && d < 60) corte(j, x - d); p++; y = ini(p); j0 = j;
        }
        const pf = Math.max(p, pag(abajo(0, C.length) - 1)); libres = L0; for (let x = p0; x < pf; x++) libres.add(x); floats(N); y0 = Y0();
      }
      /* Imagen con texto al lado: entra entera en la hoja; si un vecino pasó a la otra hoja, ya no lleva hueco */
      if (FL.alto.has(e) && !hechos.has(e)) { const c = caja(e, y0), p = pag(c[0]); if (c[0] + FL.alto.get(e) > fin(p) + 1 && c[0] > ini(p) + 12) { regla(ini(p + 1) - pb); i--; continue; } }
      if (FL.hueco.has(e) && !hechos.has(e)) { const p = pag(caja(FL.hueco.get(e), y0)[0]); if (pag(caja(e, y0)[0]) > p) { reglas.push(`${sel(e)}::before{display:none}${sel(e)}{height:auto!important;width:auto!important;display:block!important}`); regla(ini(p + 1) - pb); FL.hueco.delete(e); i--; continue; } }
      /* Líneas sueltas: ningún párrafo deja un solo renglón al pie de una hoja o al inicio de la otra; con "no partir", pasa entero */
      if (/^(P|BLOCKQUOTE|UL|OL)$/.test(e.nodeName)) { const c = caja(e, y0); if (pag(c[0]) === pag(c[1] - 2)) continue; let va = false;
        for (const x of /^[UO]L$/.test(e.nodeName) ? e.querySelectorAll('li') : [e]) {
          const c = caja(x, y0); if (pag(c[0]) === pag(c[1] - 2)) continue; const l = renglones(x, y0), P = l.map(q => pag((q[0] + q[1]) / 2)); if (l.length < 2) continue;
          for (let p = P[0]; p < P[P.length - 1]; p++) { const a = P.indexOf(p), n1 = P.filter(q => q === p).length, n2 = P.filter(q => q === p + 1).length, pri = !a, ult = P[P.length - 1] === p + 1; if (!n1 || V[p]) continue; const m = pri && x.classList.contains('jun') && l[l.length - 1][1] - ini(p + 1) + l[a + n1 - 1][1] - l[a][0] < ut(p + 1) ? n1 : pri && n1 === 1 ? 1 : ult && n2 === 1 ? (n1 > 2 ? 1 : pri ? n1 : 0) : 0; if (!m) continue; const q = l[a + n1 - m]; if (q[0] < ini(p) + 30) continue;
            /* En un párrafo suelto que pasa entero basta con bajarlo; si solo pasa una parte, la hoja termina un renglón antes */
            if (x === e && pri && m === n1) { if (hechos.has(e)) continue; regla(ini(p + 1) - pb); i = Math.max(-1, i - 2); break; }
            V[p] = Math.max(1, fin(p) - (q[0] + q[1]) / 2); va = true; break; }
          if (va) break;
        }
        if (va) { V.forEach((v, p) => { const I = cor.children[p * 2], D = I && I.nextElementSibling; if (!D || I.v === v) return; I.v = v; I.style.height = ut(p) - (R[p] || 0) - v + 'px'; D.style.height = mt + mb + G + (R[p] || 0) + v + 'px'; }); y0 = Y0(); vueltas++; i = Math.max(-1, i - 2); }
      }
    }
    if (lim < 1e9) { lim = 1e9; pone(); y0 = Y0(); } return floats;
  };
  /* Notas al pie: se acomoda, se mira en qué hoja cayó cada llamada y se reserva el alto; se repite hasta que calza */
  const conFl = !!ed.querySelector(Q_FL); if (conFl) { cor.innerHTML = ''; FL = flotantes(B, e => `#editor>:nth-child(${pos.get(e)})`, k, h - mt - mb, r => { st.textContent = `@media ${hojas.imp ? 'all' : 'screen'}{${r.join('')}}`; }); }
  const L = [...ed.querySelectorAll('.nota:not([data-fin])')].filter(n => !n.closest('del,[data-tc=del]')), P = [...$('#notas').querySelectorAll('p')]; let R = [], por = [], floats;
  if (L.length) {
    let md = $('#mideN'); if (!md) { md = document.createElement('div'); md.id = 'mideN'; $('#hoja').append(md); } md.innerHTML = P.map(p => p.outerHTML).join(''); const mideA = g => { if (mix) { md.style.left = (WM - (g ? h : w)) / 2 + ml + 'px'; md.style.right = (WM - (g ? h : w)) / 2 + mr + 'px'; } return [...md.children].map(x => x.getBoundingClientRect().height / k + 5.4); }, alt = mideA(false), altG = mix ? mideA(true) : alt; md.remove();
    const firma = JSON.stringify([w, h, Docx.margenes(a), alt, altG]), C = hojas.nt && hojas.nt.f === firma ? hojas.nt : hojas.nt = { f: firma, R: [], fijo: {} }; R = C.R.slice();
    for (let v = 0; ; v++) {
      floats = acomodaH(R); por = []; L.forEach((n, i) => { const r = n.getClientRects()[0] || n.getBoundingClientRect(), p = pag((r.top + r.height / 2 - y0) / k); (por[p] = por[p] || []).push(i); });
      const pide = p => por[p] ? Math.min(ut(p) - 80, 14 + por[p].reduce((x, i) => x + (gir(p) ? altG : alt)[i], 0)) : 0; let mal = -1; for (let p = 0; p < Math.max(R.length, por.length); p++) { const q = pide(p), r = R[p] || 0; if (q > r + .5 || q < r - .5 && C.fijo[p] !== r + '|' + q) { mal = p; break; } }
      if (mal < 0 || v > 14) break; const viejo = R.slice(); let bajo = false;
      for (let p = mal; p < Math.max(R.length, por.length); p++) { const q = pide(p), r = R[p] || 0; if (q < r && p === mal && v) { C.fijo[p] = r + '|' + q; bajo = true; break; } R[p] = q; } if (!bajo && v > 8) R = R.map((x, i) => Math.max(x || 0, viejo[i] || 0)); for (let i = 0; i < R.length; i++) R[i] = R[i] || 0;
    }
    C.R = R.slice();
  } else { hojas.nt = null; floats = acomodaH(R); }
  const u = B[B.length - 1], n = hojas.n = u ? pag(lineas(u, y0)[1] - 1) + 1 : 1; floats(n - 1);
  $('#hoja').style.minHeight = tp(n) - G + 'px'; hojas.pag = y => pag(y); hojas.geo = Array.from({ length: n }, (_, p) => ({ y: tp(p), x: xo(p), w: an(p), h: al(p) })); const geo = p => mix || des(p) ? `;left:${xo(p)}px;right:auto;width:${an(p)}px${des(p) ? `;--ml:${mr}px;--mr:${ml}px` : ''}` : '';
  let rn = []; if (a.renglones) { const l = B.flatMap(e => e.nodeName === 'TABLE' || e.classList.contains('indice') || e.classList.contains('finales') || e.classList.contains('cols') ? [] : /^[UO]L$/.test(e.nodeName) ? [...e.querySelectorAll('li')] : [e]); for (const e of l) { let q = renglones(e, y0); if (!q.length) { const c = caja(e, y0); if (e.nodeName === 'HR') continue; q = [c]; } for (const [x, z] of q) { const c = (x + z) / 2, p = pag(c); (rn[p] = rn[p] || []).push(c - tp(p)); } } }
  const SE = B.filter(e => e.dataset.sec).map(e => ({ p: pag(lineas(e, y0)[0] + 1), o: leeSec(e) })).filter(s => s.o), T1 = usaCE(a) ? B.filter(e => e.nodeName === 'H1' && e.textContent.trim()).map(e => [pag(lineas(e, y0)[0] + 1), e.textContent.replace(/\s+/g, ' ').trim()]) : [], tDe = i => (T1.find(t => t[0] === i) || T1.filter(t => t[0] < i).pop() || [0, ''])[1], aP = i => { const q = ladoPar(ajParte(a, SE, i, n), a, i); return conCE(q, T1.length || usaCE(a) ? tDe(i) : '', formaPg(i + (q.n0 === undefined ? q.n1 || 1 : q.n0), q.np), q.tot || n); }, pie = i => a.sinPrim && !i ? '' : pieHTML(aP(i), mb, i, n), cab = i => a.sinPrim && !i ? '' : cabHTML(aP(i), mt);
  hojas.tots = SE.map((s, i) => (i < SE.length - 1 ? SE[i + 1].p : n) - s.p); hojas.num = i => { const q = aP(i); return i + (q.n0 === undefined ? q.n1 || 1 : q.n0); };
  capa.innerHTML = Array.from({ length: n }, (_, i) => `<div class="pag" style="top:${tp(i)}px;height:${al(i)}px${geo(i)}">${a.mi ? `<img class="agi" src="${a.mi}" alt="" style="width:${an(i) * (a.mw || .6)}px">` : ''}${a.borde && (!a.bpr || a.bpr === '1' === !i) ? '<div class="orl"></div>' : ''}${a.marca ? `<div class="agua">${esc(a.marca)}</div>` : ''}${cab(i)}${pie(i)}${(rn[i] || []).map((y, j) => [y, j + 1 + (a.rnr ? rn.slice(0, i).reduce((s, l) => s + (l || []).length, 0) : 0)]).filter(q => q[1] % (a.rnc || 1) === 0).map(([y, k]) => `<span class="rn" style="top:${y.toFixed(1)}px">${k}</span>`).join('')}</div>`).join('');
  // donde una tabla cruza de hoja, los márgenes se pintan por encima para tapar sus bordes
  fr.innerHTML = [...cruces].filter(([i]) => i < n - 1).map(([i, [y, bd]]) => `<div style="top:${y + 1}px;height:${tp(i) + al(i) - y - 1}px${geo(i)}">${bd ? '<u class="s"></u>' : ''}${pie(i)}</div>${G ? `<div class="g" style="top:${tp(i) + al(i)}px;height:${G}px"></div>` : ''}<div style="top:${tp(i + 1)}px;height:${mt}px${geo(i + 1)}">${cab(i + 1)}${bd ? '<u></u>' : ''}</div>`).join('') + por.map((l, p) => l ? `<div class="np" style="top:${(tp(p) + al(p) - mb - (R[p] || 0)).toFixed(1)}px;height:${R[p]}px${mix ? `;--ml:${xo(p) - des(p) + ml}px;--mr:${xo(p) - des(p) + mr}px` : ''}"><hr>${l.map(i => P[i].outerHTML).join('')}</div>` : '').join('');
  for (const [e, nc, p, F] of cabs) { if (p >= n) continue; const r = e.getBoundingClientRect(), d = document.createElement('div'), t = e.cloneNode(false), g = e.querySelector(':scope > colgroup'), b = document.createElement('tbody'); if (g) t.append(g.cloneNode(true)); t.append(b); [...e.rows].slice(0, nc).forEach((f, i) => { const q = f.cloneNode(true); q.style.height = F[i] + 'px'; b.append(q); }); t.querySelectorAll('.nota,[data-mk]').forEach(x => x.remove()); t.querySelectorAll('[data-cp],[data-rf],[data-cid]').forEach(x => ['data-cp', 'data-rf', 'data-cid'].forEach(k => x.removeAttribute(k))); d.className = 'cabT'; d.style.cssText = `top:${ini(p)}px;left:${(r.left - $('#hoja').getBoundingClientRect().left) / k}px;width:${r.width / k}px`; d.append(t); fr.append(d); }
  hojas.ult = { s: st.textContent, f: firmaH, g: foto2() };
  mesa.scrollTop = sc;
}
$('#hoja').addEventListener('click', e => { const p = e.target.closest('.np [data-n]'); if (p) editaNota([...ed.querySelectorAll('.nota:not([data-fin])')].filter(n => !n.closest('del,[data-tc=del]'))[p.dataset.n]); });

/* ---------- control de cambios mientras se escribe ----------
   Se escribe normal; en cada pausa se compara con el original y se marcan solo los párrafos que cambiaron. Así funciona
   igual con cualquier teclado, corrector o dictado, y lo borrado vuelve a aparecer tachado. */
const enDel = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return e && e.closest('del,[data-tc=del]'); };
const hojasTxt = () => [...ed.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote')].filter(b => !b.closest('[data-tc=del]') && ![...b.children].some(k => /^(P|H[1-6]|BLOCKQUOTE)$/.test(k.nodeName)));
const vivos = b => { const w = document.createTreeWalker(b, 4), o = []; let t; while ((t = w.nextNode())) if (!t.parentElement.closest('del') && bloqueDe(t) === b) o.push(t); return o; };
/* Un lugar del texto que no depende de las marcas: número de párrafo y letras antes, sin contar lo borrado */
function lugar(n, o) { if (!ed.contains(n)) return null; o = Math.min(o, n.nodeType === 3 ? n.length : n.childNodes.length); /* Safari puede dejar el cursor más allá del texto */ const r = document.createRange(); r.setStart(n, o); r.collapse(true); const l = hojasTxt(); let i = l.indexOf(bloqueDe(n)); if (i < 0) { i = 0; while (i < l.length - 1 && r.comparePoint(l[i + 1], 0) <= 0) i++; } if (!l[i]) return null; let c = 0; for (const t of vivos(l[i])) { const x = t === n ? t.data.slice(0, o) : r.comparePoint(t, 0) < 0 ? t.data : ''; c += x.replace(/\u200b/g, '').length; } return [i, c]; }
function ponLugar([i, c]) { const b = hojasTxt()[i]; if (!b) return null; const l = vivos(b); for (const t of l) { if (c <= t.length && (c || t === l[0])) { const q = t.parentElement.closest('.tab'); return q ? [q.parentNode, [...q.parentNode.childNodes].indexOf(q) + (c ? 1 : 0)] : [t, c]; } c -= t.length; } const u = l[l.length - 1]; return u ? [u, u.length] : [b, 0]; }
let compone = false; ed.addEventListener('compositionstart', () => compone = true); ed.addEventListener('compositionend', () => { compone = false; rescata(); if (doc.base) vivoPronto(); });
let baseB = [null, null]; const vivoPronto = () => { clearTimeout(vivoPronto.t); vivoPronto.t = setTimeout(marcaVivo, 350); };
function marcaVivo() {
  clearTimeout(vivoPronto.t); if (!doc.base || compone || hojas.imp) return; const s = getSelection(), dentro = s.rangeCount && ed.contains(s.anchorNode), ac = document.activeElement === ed;
  if (dentro && s.isCollapsed && s.anchorNode.nodeType === 3 && s.anchorNode.data === '\u200b') return; // letra elegida para lo que se va a escribir
  if (baseB[0] !== doc.base) baseB = [doc.base, Modelo.deHTML(doc.base)];
  const d = document.createElement('div'); d.innerHTML = Modelo.html(Comparar.comparar(baseB[1], Modelo.resolver(Modelo.leer(ed), true), doc.fino)) || '<p><br></p>'; desfasado = false;
  const cl = e => e.outerHTML.replace(/ data-cid="[^"]*"| class="foco"| foco(?=")/g, ''), X = [...ed.children], Y = [...d.children], x = X.map(cl), y = Y.map(cl); let i = 0, p = x.length, q = y.length;
  while (i < p && i < q && x[i] === y[i]) i++; while (p > i && q > i && x[p - 1] === y[q - 1]) { p--; q--; } if (i === p && i === q) return;
  const h0 = ed.innerHTML, A = dentro && lugar(s.anchorNode, s.anchorOffset), Z = dentro && (s.isCollapsed ? A : lugar(s.focusNode, s.focusOffset)), sc = $('#mesa').scrollTop, ref = X[p] || null; Y.slice(i, q).forEach(e => ed.insertBefore(e, ref)); X.slice(i, p).forEach(e => e.remove());
  const a = A && ponLugar(A), z = Z && ponLugar(Z); if (a && z) { if (ac) s.setBaseAndExtent(a[0], a[1], z[0], z[1]); rango = document.createRange(); rango.setStart(...a); rango.setEnd(...z); if (rango.collapsed && Z !== A) { rango.setStart(...z); rango.setEnd(...a); } }
  $('#mesa').scrollTop = sc; if (hist[hi] && hist[hi].h === h0) hist[hi].h = ed.innerHTML; marca(); pinta();
}
/* Si el cursor quedó pegado a algo borrado, el navegador escribe dentro del tachado: se saca y queda como texto nuevo */
let borr = []; function rescata() { for (const [e, t] of borr) { if (!e.isConnected || e.textContent.length <= t.length) continue; const x = e.textContent; let i = 0, f = 0; while (i < t.length && x[i] === t[i]) i++; while (f < t.length - i && x[x.length - 1 - f] === t[t.length - 1 - f]) f++; const nu = x.slice(i, x.length - f), n = document.createElement(e.nodeName === 'DEL' ? 'ins' : 'p'); e.textContent = t; n.textContent = nu; if (e.nodeName === 'LI') { const li = document.createElement('li'); li.textContent = nu; e.after(li); getSelection().collapse(li.firstChild, nu.length); continue; } e.after(n); getSelection().collapse(n.firstChild, nu.length); } borr = []; }
/* Borrar saltándose lo que ya está tachado */
function borraVivo(tipo) {
  const s = getSelection(), atras = /Backward/.test(tipo); if (!s.isCollapsed) return false; const b = bloqueDe(s.anchorNode), n0 = s.anchorNode, o0 = s.anchorOffset, r = document.createRange(); if (!b) return false; r.setStart(n0, o0); r.collapse(true);
  const T = hojasTxt().flatMap(vivos).filter(t => t.data.replace(/\u200b/g, '')), cmp = t => t === n0 ? (atras ? (o0 > 0 ? -1 : 1) : (o0 < t.length ? 1 : -1)) : r.comparePoint(t, 0); let t = null; if (atras) for (const x of T) { if (cmp(x) < 0) t = x; else break; } else t = T.find(x => cmp(x) > 0);
  const a0 = document.createRange(); if (t) { if (atras) { a0.setStart(t, t === n0 ? o0 : t.length); a0.setEnd(n0, o0); } else { a0.setStart(n0, o0); a0.setEnd(t, t === n0 ? o0 : 0); } }
  const pegado = t && (() => { const f = a0.cloneContents(); return !!f.querySelector('del,[data-tc=del]') || !!enDel(n0); })(); if (!pegado || t.parentElement.closest('.tab')) return false;
  if (bloqueDe(t) === b) { s.collapse(t, atras ? t.length : 0); s.modify('extend', atras ? 'backward' : 'forward', /Word/.test(tipo) ? 'word' : /Line/.test(tipo) ? 'lineboundary' : 'character'); }
  else { const l = hojasTxt(), i = l.indexOf(b), v = l[i + (atras ? -1 : 1)]; if (i < 0 || !v) return false; const w = vivos(v), z = atras ? [w[w.length - 1] || v, w.length ? w[w.length - 1].length : 0] : [w[0] || v, 0]; if (atras) s.setBaseAndExtent(z[0], z[1], n0, o0); else s.setBaseAndExtent(n0, o0, z[0], z[1]); }
  document.execCommand('delete'); return true;
}
let porMi = false; ed.addEventListener('beforeinput', e => {
  if (!doc.base || porMi) return; if (/^insert/.test(e.inputType) && !compone) borr = [...ed.querySelectorAll('del,[data-tc=del]')].filter(x => x.nodeName !== 'TABLE').map(x => [x, x.textContent]);
  if (/^delete(Content|Word|SoftLine)(Backward|Forward)$/.test(e.inputType) && e.cancelable && !compone) { porMi = true; try { if (borraVivo(e.inputType)) e.preventDefault(); } finally { porMi = false; } }
});

/* Numeración de listas */
const NUMS = [['', '1. 2. 3.'], ['1p', '1) 2) 3)'], ['a', 'a. b. c.'], ['ap', 'a) b) c)'], ['A', 'A. B. C.'], ['i', 'i. ii. iii.'], ['I', 'I. II. III.'], ['m', '1. 1.1. 1.1.1.']];
const listaAct = () => { const n = rango && nodoIni(), e = n && (n.nodeType === 1 ? n : n.parentElement).closest('ol,ul'); return e && ed.contains(e) ? e : null; };
const sigDe = o => { let n = 0; for (const x of ed.querySelectorAll('ol')) { if (x === o) break; if (x.parentElement.closest('ol,ul') || x.contains(o)) continue; n = (x.start || 1) - 1 + [...x.children].filter(k => k.nodeName === 'LI').length; } return n + 1; };
function numeracion() {
  restaura(); const g = rango, o = listaAct(), act = o && (/(?:^| )n-(\w+)/.exec(o.className) || [])[1] || '';
  const c = panel('Numeración', '<div class="nums">' + NUMS.map(([k, t]) => `<button class="sec${o && o.nodeName === 'OL' && k === act ? ' on' : ''}" data-n="${k}">${t.split(' ').join('<br>')}</button>`).join('') + '</div>' + campo('ni', 'Empezar en', o && o.nodeName === 'OL' ? o.start : 1, 'type="number" min="1" max="999" inputmode="numeric"') + '<button class="sec" data-v="sig">Seguir la numeración anterior</button><button class="sec" data-v="pro">Numeración a tu gusto: “Artículo 1.”, “a)”…</button><button class="ppal" style="margin-top:12px">Aplicar</button><p class="nota" style="margin-top:10px">Para bajar de nivel usá → Sangría. Con 1.1 se numera cada nivel.</p>'); let f = act;
  c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { f = b.dataset.n; c.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); });
  c.querySelector('[data-v=pro]').onclick = () => { rango = g; A.numeraP(); };
  c.querySelector('[data-v=sig]').onclick = () => { $('#ni').value = sigDe(o); };
  c.querySelector('.ppal').onclick = () => { const i = Math.min(999, Math.max(1, parseInt(val('ni'), 10) || 1)); cerrar(); rango = g; restaura(true); if (!o || o.nodeName !== 'OL') cmd('insertOrderedList'); const l = o && o.isConnected && o.nodeName === 'OL' ? o : listaAct(); if (!l) return; opera(() => { l.className = f ? 'n-' + f : ''; if (!f) l.removeAttribute('class'); if (i > 1) { l.start = i; l.style.setProperty('--ini', i - 1); } else { l.removeAttribute('start'); l.removeAttribute('style'); } }); };
}

/* Estilos del documento */
function estilos(k = 'h1') {
  const N = { h1: 'Título', h2: 'Subtítulo', h3: 'Título 3', h4: 'Título 4', h5: 'Título 5', h6: 'Título 6' }, e = Docx.estilo(doc.aj, k), fs = FUENTES.includes(e.fuente) || !e.fuente ? FUENTES : [e.fuente, ...FUENTES];
  const c = panel('Estilos', '<div class="pest">' + Object.entries(N).map(([x, n]) => `<button class="sec${x === k ? ' on' : ''}" data-k="${x}">${n}</button>`).join('') + '</div><p class="res" id="ev">Texto de muestra</p><div class="dos">' + lista('ef', 'Fuente', [['', 'La del documento'], ...fs.map(x => [esc(x), esc(x)])], e.fuente || '') + campo('es', 'Tamaño', e.tam, 'type="number" min="8" max="48" step="0.5"') + lista('ea', 'Alineación', [['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha'], ['justify', 'Justificado']], e.align || 'left') + `<label class="c">Color<input type="color" id="ec" value="#${e.color || '000000'}"></label>` + campo('ean', 'Espacio antes (pt)', e.an, 'type="number" min="0" max="72"') + campo('ede', 'Espacio después (pt)', e.de, 'type="number" min="0" max="72"') + `</div><label class="k"><input type="checkbox" id="eb"${e.b ? ' checked' : ''}>Negrita</label><label class="k"><input type="checkbox" id="ei"${e.i ? ' checked' : ''}>Cursiva</label><label class="k"><input type="checkbox" id="em"${e.may ? ' checked' : ''}>Todo en mayúsculas</label><button class="ppal">Aplicar a todo el documento</button><button class="sec" data-v="o">Volver al original</button>`);
  const lee = () => { const n = (i, m, M, d) => { const x = parseFloat(val(i)); return x >= m && x <= M ? x : d; }, o = { tam: n('es', 8, 48, e.tam), align: val('ea') === 'left' ? '' : val('ea'), b: $('#eb').checked, i: $('#ei').checked, may: $('#em').checked, an: n('ean', 0, 72, e.an), de: n('ede', 0, 72, e.de) }; if (val('ef')) o.fuente = val('ef'); if ($('#ec').value !== '#000000') o.color = $('#ec').value.slice(1); return o; };
  const ver = () => { const o = lee(), v = $('#ev').style; v.cssText = `font:${o.i ? 'italic ' : ''}${o.b ? 700 : 400} ${o.tam}pt '${(o.fuente || doc.aj.fuente).replace(/'/g, '')}',serif;color:#${o.color || '000'};text-align:${o.align || 'left'};text-transform:${o.may ? 'uppercase' : 'none'};background:#fff;border:1px solid var(--li)`; }; ver(); c.oninput = ver;
  const pon = o => { doc.aj = { ...doc.aj, est: { ...(doc.aj.est || {}), [k]: o } }; if (!o) delete doc.aj.est[k]; aplica(); pinta(); marca(); };
  c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { c.oninput = null; estilos(b.dataset.k); }); c.querySelector('.ppal').onclick = () => { const o = lee(); c.oninput = null; cerrar(); pon(o); avisa('Estilo cambiado'); }; c.querySelector('[data-v=o]').onclick = () => { c.oninput = null; pon(null); estilos(k); };
}

/* Autocorrección al escribir. Deshacer quita solo la corrección. No toca el apóstrofo: en varias lenguas es una letra. */
let auto = { com: true, may: true, sim: true, l: [] };
const ABR = /(?:^|[\s(«“])(?:art|arts|inc|incs|núm|nums?|no|nos|pág|págs|p|pp|lic|licda|dr|dra|sr|sra|srta|ing|msc|etc|ej|vs|cía|ltda|exp|res|tel|av|avda|cf|fs?|ss|aprox|máx|mín|vol|cap|ed|[a-z]|s\.a|s\.r\.l|ee\.uu)\.$/i;
function autocorrige(e) {
  if (e.inputType !== 'insertText' || !e.data || e.isComposing) return; const s = getSelection(), t = s.anchorNode, i = s.anchorOffset; if (!s.isCollapsed || !t || t.nodeType !== 3) return; const d = e.data[e.data.length - 1], b = bloqueDe(t); if (!b || !i) return;
  const r = document.createRange(); r.selectNodeContents(b); r.setEnd(t, i); const x = r.toString().replace(/\u200b/g, '').replace(/\u00a0/g, ' '), cam = (n, y) => { if (i < n) return; if (t.data[i - 1] === '\u00a0') y = y.replace(/ $/, '\u00a0'); /* un espacio común al final del párrafo se pierde */ foto(); t.replaceData(i - n, n, y); s.collapse(t, i - n + y.length); rango = s.getRangeAt(0).cloneRange(); foto(); marca(); };
  if (auto.sim !== false) { const q = simA(d, x); if (q) return cam(...q); }
  if (auto.com && d === '"') return cam(1, /(^|[\s([{«“¿¡–—-])"$/.test(x) ? '“' : '”');
  if (auto.com && /[^-]--$/.test(x)) return cam(2, '–'); if (auto.com && /[^.]\.\.\.$/.test(x)) return cam(3, '…');
  if (auto.l.length && /^[\s\u00a0.,;:)]$/.test(d)) { const m = /([\p{L}\p{N}]+).$/u.exec(x), q = m && auto.l.find(z => z[0] === m[1]) || m && auto.l.find(z => z[0].toLowerCase() === m[1].toLowerCase()); if (q) return cam(m[1].length + 1, q[1] + d); }
  if (auto.may && /\p{Ll}/u.test(d)) { const a = x.slice(0, -1); if (!a.trim() || /[.!?]\s+$/.test(a) && !/\.\.\.\s+$/.test(a) && !ABR.test(a.trimEnd()) && !/\d\.\s+$/.test(a)) { const y = d.toLocaleUpperCase('es'); if (y !== d) cam(1, y); } }
}
ed.addEventListener('input', autocorrige);
function autocorreccion() {
  const c = panel('Autocorrección', `<label class="k"><input type="checkbox" id="ac"${auto.com ? ' checked' : ''}>Comillas “ ”, guion – y puntos …</label><label class="k"><input type="checkbox" id="ay"${auto.may ? ' checked' : ''}>Mayúscula al empezar una oración</label><label class="k"><input type="checkbox" id="asi"${auto.sim !== false ? ' checked' : ''}>Símbolos: --> da →, 1/2 da ½, (tm) da ™ y --- con Enter da una línea</label><h3>Mis abreviaturas</h3><p class="nota">Escribís la abreviatura y un espacio, y sale el texto completo. Por ejemplo: cpc → Código Procesal Civil.</p><div class="dos">${campo('aa', 'Abreviatura', '', 'autocapitalize="off" autocorrect="off" maxlength="20"')}${campo('at2', 'Texto completo', '')}</div><button class="ppal">Agregar</button><div style="margin-top:12px">${auto.l.map((x, i) => `<div class="fila"><span><b>${esc(x[0])}</b> → ${esc(x[1])}</span><button class="x" data-q="${i}" aria-label="Quitar ${esc(x[0])}">✕</button></div>`).join('')}</div>`);
  $('#ac').onchange = $('#ay').onchange = $('#asi').onchange = () => { auto.com = $('#ac').checked; auto.may = $('#ay').checked; auto.sim = $('#asi').checked; conf(); };
  c.querySelector('.ppal').onclick = () => { const k = val('aa'), t = val('at2'); if (!/^[\p{L}\p{N}]+$/u.test(k)) return avisa('La abreviatura lleva solo letras y números, sin espacios'); if (!t) return avisa('Falta el texto completo'); auto.l = [...auto.l.filter(x => x[0] !== k), [k, t]].sort((a, b) => a[0].localeCompare(b[0], 'es')); conf(); autocorreccion(); };
  c.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { auto.l.splice(b.dataset.q, 1); conf(); autocorreccion(); });
}

/* Palabras seleccionadas en la barra de estado, como en Word */
let tCu; document.addEventListener('selectionchange', () => { clearTimeout(tCu); tCu = setTimeout(() => { const s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode) && !s.isCollapsed) { const n = (s.toString().match(/[\p{L}\p{N}]+/gu) || []).length; $('#cuenta').textContent = `✓ ${n} de ${pinta.p} palabras`; pinta.sel = true; } else if (pinta.sel) { pinta.sel = false; $('#cuenta').textContent = pinta.t; } }, 150); });

Object.assign(A, { numeracion, estilos: () => estilos(), autocorreccion,
  pegarTexto: async () => { const g = rango; let t; try { t = await navigator.clipboard.readText(); } catch (e) { return avisa('El teléfono no dio permiso. Mantené presionado el texto y elegí Pegar.'); } if (!t) return avisa('No hay texto copiado'); rango = g; restaura(true); inserta(t.split(/\r?\n/).length > 1 ? t.split(/\r?\n/).map(x => `<p>${conTab(x) || '<br>'}</p>`).join('') : conTab(t)); } });
