// Junta en publico/ solo lo que se sirve en la web (lo usa Vercel; GitHub Pages sirve la raíz tal cual). publico/ no se guarda en git.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), P = path.join(R, 'publico');
fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(P);
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'iconos', 'lib', 'pagar', 'privacidad', 'terminos']) fs.cpSync(path.join(R, f), path.join(P, f), { recursive: true });
console.log('publico/ listo');
