/* ---------- aportes de la comunidad al diccionario ----------
   Los mismos que muestran Matriz Contable y la página (colección pública diccionarioIndigena). Se leen al abrir el diccionario, una vez al día,
   y quedan guardados para usarlos sin internet. Solo se lee: no se manda nada de la persona ni del documento. */
const DICOM = 'https://firestore.googleapis.com/v1/projects/matriz-contable-cr-app/databases/(default)/documents/diccionarioIndigena?pageSize=300', LEN_C = { bribri: 'Bribri', cabecar: 'Cabécar', maleku: 'Maleku', boruca: 'Boruca', ngabe: 'Ngäbere', terraba: 'Térraba' };
const sumaDicom = L => { const d = diccionario(); if (diccionario.c) d.length = diccionario.c; else diccionario.c = d.length; const v = new Set(d.map(x => x.l + '|' + x.n + '|' + x.k)); for (const [l, es, t, nota] of L) { const x = { es, t, nota, l: LEN_C[l], k: norL(es), n: norL(t) }, k = x.l + '|' + x.n + '|' + x.k; if (!x.l || v.has(k)) continue; v.add(k); d.push(x); } if (typeof listaT === 'function') listaT.c = {}; return d.length - diccionario.c; };
async function traeDicom(fin) {
  if (traeDicom.ya) return; traeDicom.ya = true; let g = null; try { g = (await BD.todos()).find(x => x.id === '_dicom') || null; } catch (e) { /* sin guardado */ } if (g && Array.isArray(g.L) && sumaDicom(g.L) && fin) fin(); if (g && Date.now() - g.t < 864e5) return;
  try {
    const L = []; let tk = ''; for (let i = 0; i < 40; i++) { const r = await fetch(DICOM + (tk ? '&pageToken=' + encodeURIComponent(tk) : ''), { credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); const j = await r.json(); for (const q of j.documents || []) { const f = q.fields || {}, s = (k, n) => String((f[k] || {}).stringValue || '').replace(/\s+/g, ' ').trim().slice(0, n), l = s('idioma', 12), es = s('palabraEspanol', 120), t = s('palabraIndigena', 120).normalize('NFC'), a = s('autor', 60); if (Object.hasOwn(LEN_C, l) && es && t) L.push([l, es, t, [s('notas', 200), 'aporte de la comunidad' + (a && !a.includes('@') ? ` (${a})` : '')].filter(Boolean).join(' · ')]); } tk = j.nextPageToken; if (!tk) break; }
    sumaDicom(L); await BD.pon({ id: '_dicom', t: Date.now(), L }); if (fin) fin();
  } catch (e) { traeDicom.ya = false; /* sin internet: queda lo que ya había */ }
}
