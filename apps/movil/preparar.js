// Copia la página publicada a assets/web/, que va dentro de la app. No se guarda en git; EAS lo corre solo antes de compilar.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..', '..'), d = path.join(__dirname, 'assets', 'web');
fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
fs.copyFileSync(path.join(raiz, 'index.html'), path.join(d, 'pagina.wcweb'));
for (const f of ['pdf-lib.min.js', 'pdf.min.js', 'pdf.worker.min.js', 'orto-es.js']) fs.copyFileSync(path.join(raiz, 'lib', f), path.join(d, f + '.wcweb'));
console.log('Listo: assets/web/ tiene la página y las librerías');
