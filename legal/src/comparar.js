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
  const igP = (a, b) => (a.x || a.img || a.nota) === (b.x || b.img || b.nota);
  const conj = b => new Set((Modelo.textoB(b).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []));
  function parecido(a, b) {
    if (a.t !== 'p' || b.t !== 'p') return 0;
    const A = conj(a), B = conj(b); if (!A.size || !B.size) return 0;
    let c = 0; A.forEach(x => B.has(x) && c++); return 2 * c / (A.size + B.size);
  }
  function parrafo(v, n) {
    const a = palabras(v.runs), b = palabras(n.runs), ops = lcs(a, b, igP);
    // una igualdad que es solo espacio entre dos cambios se absorbe: evita confeti
    for (let i = 1; i < ops.length - 1; i++) if (ops[i][0] === '=' && ops[i - 1][0] !== '=' && ops[i + 1][0] !== '=' && /^\s+$/.test(a[ops[i][1]].x || '')) { ops.splice(i, 1, ['-', ops[i][1]], ['+', , ops[i][2]]); i++; }
    const runs = []; let d = [], s = [];
    const pon = r => { const u = runs[runs.length - 1]; if (u && u.x != null && r.x != null && Modelo.mismo(u, r)) u.x += r.x; else runs.push({ ...r }); };
    const vacia = () => { d.forEach(pon); s.forEach(pon); d = []; s = []; };
    for (const [o, i, j] of ops) { if (o === '=') { vacia(); pon(b[j]); } else if (o === '-') d.push({ ...a[i], tc: 'del' }); else s.push({ ...b[j], tc: 'ins' }); }
    vacia(); return { ...n, runs };
  }
  const todo = (b, tc) => b.t === 'p' ? { ...b, tc, runs: b.runs.map(r => ({ ...r, tc })) } : { ...b, tc };
  function comparar(viejo, nuevo) {
    const ka = viejo.map(b => b.t + Modelo.textoB(b)), kb = nuevo.map(b => b.t + Modelo.textoB(b));
    const out = []; let D = [], I = [];
    const vacia = () => {
      let k = 0;
      for (const d of D) {
        let mej = -1, p = .4; for (let j = k; j < I.length; j++) { const q = parecido(d, I[j]); if (q > p) { p = q; mej = j; } }
        if (mej < 0) { out.push(todo(d, 'del')); continue; }
        while (k < mej) out.push(todo(I[k++], 'ins'));
        out.push(parrafo(d, I[k++]));
      }
      while (k < I.length) out.push(todo(I[k++], 'ins'));
      D = []; I = [];
    };
    for (const [o, i, j] of lcs(ka, kb, (x, y) => x === y)) { if (o === '=') { vacia(); out.push(nuevo[j]); } else if (o === '-') D.push(viejo[i]); else I.push(nuevo[j]); }
    vacia(); return out;
  }
  return { comparar };
})();
