// El diccionario se mantiene en Matriz Contable; WC Legal lo copia de ahí.
//   node legal/diccionario.js ../matriz-contable-app/assets/hoja-matriz-contable.html            copia
//   node legal/diccionario.js ../matriz-contable-app/assets/hoja-matriz-contable.html --revisar  solo compara (sale con 1 si no son iguales)
// Con un tercer archivo (public/diccionario-indigena.json del sitio) también compara la página.
const fs = require('fs'), p = require('path'), [mat, ...r] = process.argv.slice(2), sitio = r.find(x => /\.json$/.test(x)), rev = r.includes('--revisar'), TXT = p.join(__dirname, 'src/diccionario.txt');
if (!mat) { console.error('Falta la ruta de hoja-matriz-contable.html'); process.exit(2); }
const ID = { bribri: 'dictBribriDatos', cabecar: 'dictCabecarDatos', maleku: 'dictMalekuDatos', boruca: 'dictBorucaDatos', ngabe: 'dictNgabeDatos', terraba: 'dictTerrabaDatos' }, h = fs.readFileSync(mat, 'utf8');
const fila = l => { const q = l.split('|').map(x => x.trim()); return q[0] && q[1] ? q.slice(0, q[2] ? 3 : 2).join('|') : ''; }, M = {}; let n = 0;
for (const [l, id] of Object.entries(ID)) { const m = new RegExp(`<script[^>]*id="${id}"[^>]*>([^]*?)</script>`).exec(h); if (!m) { console.error('No está ' + id); process.exit(2); } M[l] = m[1].split('\n').map(fila).filter(Boolean); n += M[l].length; }
const txt = Object.entries(M).map(([l, L]) => `#${l}\n${L.join('\n')}`).join('\n') + '\n', W = {}; let act = ''; for (const x of fs.readFileSync(TXT, 'utf8').split('\n')) { if (x[0] === '#') W[act = x.slice(1)] = []; else if (x.trim()) W[act].push(fila(x)); }
let mal = 0; const dif = (q, l, a, b) => { const A = new Set(a), B = new Set(b), f = a.filter(x => !B.has(x)).length, s = b.filter(x => !A.has(x)).length; if (f || s) { mal++; console.log(`${q} · ${l}: le faltan ${f} y tiene ${s} de más`); } };
for (const l in M) { dif('WC Legal', l, M[l], W[l] || []); if (sitio) dif('Página', l, M[l], (JSON.parse(fs.readFileSync(sitio, 'utf8')).palabras[l] || []).map(x => x.join('|'))); }
if (rev) { console.log(mal ? 'No son iguales' : `Iguales: ${n} entradas`); process.exit(mal ? 1 : 0); }
fs.writeFileSync(TXT, txt); console.log(`Copiadas ${n} entradas`);
