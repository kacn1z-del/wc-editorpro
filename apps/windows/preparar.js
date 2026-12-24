// Copia la página publicada a app/, que es lo que lleva el programa. app/ no se guarda en git.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..'), app = path.join(__dirname, 'app');
fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(app, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'lib', 'iconos']) fs.cpSync(path.join(raiz, f), path.join(app, f), { recursive: true });
console.log('Listo: app/ tiene la página, las librerías y los iconos');
