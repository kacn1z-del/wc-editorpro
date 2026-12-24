/* Comparador (redline): devuelve los bloques nuevos con ins/del marcados frente a los viejos. */
const Comparar = (() => {
  function lcs(a, b, ig) {
    let i = 0, fa = a.length, fb = b.length; const ops = [], cola = [];
    while (i < fa && i < fb && ig(a[i], b[i])) { ops.push(['=', i, i]); i++; }
    while (fa > i && fb > i && ig(a[fa - 1], b[fb - 1])) { fa--; fb--; cola.unshift(['=', fa, fb]); }
    const n = fa - i, m = fb - i, w = m + 1;
    if (n * m > 25e6) { for (let k = i; k < fa; k++) ops.push(['-', k]); for (let k = i; k < fb; k++) ops.push(['+', , k]); return ops.concat(cola); }
    const L = new Uint32Array((n + 1) * w);
    for (let x = n - 1; x >= 0; x--) for (let y = m - 1; y >= 0; y--)
      L[x * w + y] = ig(a[i + x], b[i + y]) ? L[(x + 1) * w + y + 1] + 1 : Math.max(L[(x + 1) * w + y], L[x * w + y + 1]);
    let x = 0, y = 0;
    while (x < n || y < m) {
      if (x < n && y < m && ig(a[i + x], b[i + y])) { ops.push(['=', i + x, i + y]); x++; y++; }
      else if (x < n && (y >= m || L[(x + 1) * w + y] >= L[x * w + y + 1])) ops.push(['-', i + x++]);
      else ops.push(['+', , i + y++]);
    }
    return ops.concat(cola);
  }
  const palabras = runs => runs.flatMap(r => r.x == null ? [r] : (r.x.match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu) || []).map(x => ({ ...r, x })));
  const nb = s => s && s.replace(/\u00a0/g, ' '), igP = (a, b) => (nb(a.x) || a.img || a.nota || a.mk || a.xe) === (nb(b.x) || b.img || b.nota || b.mk || b.xe);
  const forma = t => t.filas.map(f => f.map(c => (c.cs || 1) + '.' + (c.rs || 1)).join()).join('|');
  const conj = b => new Set((Modelo.textoB(b).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []));
  function parecido(a, b, fino) {
    if (a.t !== b.t || a.linea || b.linea || a.indice || b.indice || a.t === 'tabla' && forma(a) !== forma(b)) return 0; if (fino && a.t === 'tabla') return 1;
    const A = conj(a), B = conj(b); if (!A.size || !B.size) return 0;
    let c = 0; A.forEach(x => B.has(x) && c++); return 2 * c / (A.size + B.size);
  }
  function parrafo(v, n, fino) {
    if (n.t === 'tabla') return { ...n, filas: n.filas.map((f, i) => f.map((c, j) => ({ ...c, bloques: comparar(v.filas[i][j].bloques, c.bloques, fino) }))) };
    const a = palabras(v.runs), b = palabras(n.runs), ops = lcs(a, b, igP);
    // una igualdad que es solo espacio entre dos cambios se absorbe: evita confeti
    for (let i = 1; i < ops.length - 1; i++) if (ops[i][0] === '=' && ops[i - 1][0] !== '=' && ops[i + 1][0] !== '=' && /^\s+$/.test(a[ops[i][1]].x || '')) { ops.splice(i, 1, ['-', ops[i][1]], ['+', , ops[i][2]]); i++; }
    const runs = []; let d = [], s = [];
    const pon = r => { const u = runs[runs.length - 1]; if (u && u.x != null && r.x != null && Modelo.mismo(u, r)) u.x += r.x; else runs.push({ ...r }); };
    const letras = l => l.flatMap(r => r.x == null ? [r] : [...r.x].map(x => ({ ...r, x }))), igual = r => { const q = { ...r }; delete q.tc; return q; }, conF = (v, n) => { if (!fino || n.x == null) return n; const a = Modelo.pinta(v), q = { ...n }; delete q.fm; if (a !== Modelo.pinta(n)) q.fm = a; return q; };
    /* fino: dentro de una palabra cambiada, solo marca las letras que cambiaron */
    const vacia = () => { let fin = []; if (fino && d.length && s.length) { d = letras(d); s = letras(s); while (d.length && s.length && igP(d[0], s[0])) { pon(conF(d.shift(), igual(s.shift()))); } while (d.length && s.length && igP(d[d.length - 1], s[s.length - 1])) { fin.unshift(conF(d.pop(), igual(s.pop()))); } } d.forEach(pon); s.forEach(pon); fin.forEach(pon); d = []; s = []; };
    for (const [o, i, j] of ops) { if (o === '=') { vacia(); pon(conF(a[i], b[j])); } else if (o === '-') d.push({ ...a[i], tc: 'del' }); else s.push({ ...b[j], tc: 'ins' }); }
    vacia(); const pv = Modelo.pintaP(v), o = { ...n, runs }; delete o.pm; if (fino && pv !== Modelo.pintaP(n)) o.pm = pv; return o;
  }
  const clave = b => b.t + (b.linea ? '―' : b.indice ? '≡' : '') + nb(Modelo.textoB(b));
  const cambioF = (a, b) => a.t === 'p' ? Modelo.pintaP(a) !== Modelo.pintaP(b) || a.runs.length !== b.runs.length || a.runs.some((r, i) => !Modelo.mismo(r, b.runs[i])) : forma(a) === forma(b);
  const todo = (b, tc) => b.t === 'p' ? { ...b, tc, runs: b.runs.map(r => ({ ...r, tc })) } : { ...b, tc };
  function comparar(viejo, nuevo, fino) {
    const ka = viejo.map(clave), kb = nuevo.map(clave);
    const out = []; let D = [], I = [];
    const vacia = () => {
      let k = 0; if (fino && D.length === 1 && I.length === 1 && D[0].t === 'p' && I[0].t === 'p' && !D[0].linea && !I[0].linea && !D[0].indice && !I[0].indice) { out.push(parrafo(D[0], I[0], fino)); D = []; I = []; return; }
      for (const d of D) {
        let mej = -1, p = .4; for (let j = k; j < I.length; j++) { const q = parecido(d, I[j], fino); if (q > p) { p = q; mej = j; } }
        if (mej < 0) { out.push(todo(d, 'del')); continue; }
        while (k < mej) out.push(todo(I[k++], 'ins'));
        out.push(parrafo(d, I[k++], fino));
      }
      while (k < I.length) out.push(todo(I[k++], 'ins'));
      D = []; I = [];
    };
    for (const [o, i, j] of lcs(ka, kb, (x, y) => x === y)) { if (o === '=') { vacia(); out.push(fino && cambioF(viejo[i], nuevo[j]) ? parrafo(viejo[i], nuevo[j], true) : nuevo[j]); } else if (o === '-') D.push(viejo[i]); else I.push(nuevo[j]); }
    vacia(); let u = null; const sig = i => { while (out[i] && out[i].tc === 'del') i++; return out[i]; };
    out.forEach((b, i) => { if (b.tc !== 'del') return void (u = b); const s = u || sig(i); if (!s || (b.or || '') === (s.or || '') && (b.nc || 0) === (s.nc || 0)) return; const q = out[i] = { ...b }; for (const k of ['or', 'nc']) s[k] ? q[k] = s[k] : delete q[k]; });
    return out;
  }
  return { comparar };
})();
