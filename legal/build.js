// Une legal/src en un solo archivo sin dependencias de red: index.html y sw.js
const fs = require('fs'), p = require('path'), r = f => fs.readFileSync(p.join(__dirname, f), 'utf8');
const js = ['vendor/jszip.min.js', 'vendor/qrcode.js', 'src/modelo.js', 'src/comparar.js', 'src/docx.js', 'src/pdf.js', 'src/utiles.js', 'src/plantillas.js', 'src/app.js'].map(f => f === 'src/app.js' ? r(f).replace('/*DESPACHO*/', () => r('src/despacho.js')).replace('/*FORMATO*/', () => r('src/formato.js')).replace('/*MENU*/', () => r('src/menu.js')).replace('/*EXTRAS*/', () => r('src/extras.js')).replace('/*WORD*/', () => r('src/word.js')).replace('/*OBJETOS*/', () => r('src/objetos.js')).replace('/*CALCULOS*/', () => r('src/calculos.js')).replace('/*APOYO*/', () => r('src/apoyo.js')).replace('/*REGLA*/', () => r('src/regla.js')) : r(f)).join('\n;\n').replace(/<\/script/gi, '<\\/script');
const html = r('src/index.html').replace('/*CSS*/', () => r('src/app.css')).replace('/*DICC*/', () => r('src/diccionario.txt')).replace('/*JS*/', () => js);
fs.writeFileSync(p.join(__dirname, '../index.html'), html);
// El nombre de la copia sin internet cambia con el contenido, para que cada versión nueva reemplace a la anterior
fs.writeFileSync(p.join(__dirname, '../sw.js'), r('src/sw.js').replace('/*VERSION*/', require('crypto').createHash('sha256').update(html).digest('hex').slice(0, 12)));
console.log('index.html', Math.round(html.length / 1024) + ' KB');
