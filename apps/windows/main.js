// WC Legal para Windows: la misma página, en una ventana propia y sin internet.
// Se sirve desde http://localhost:<puerto> y no desde file://, para que el cifrado y el guardado funcionen igual que en la web.
const { app, BrowserWindow, shell, Menu, session, dialog } = require('electron');
const http = require('http'), fs = require('fs'), path = require('path');

const RAIZ = path.join(__dirname, 'app'), ICONO = path.join(__dirname, 'icono.png');
const PUERTO = 47322; // fijo: los documentos quedan ligados a él. No cambiarlo nunca. (Matriz usa el 47321)
const SITIO = 'https://kacn1z-del.github.io/', MAX = 60 * 1024 * 1024;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
const ABRE = /\.(docx|pdf|txt|html?|md|rtf|csv)$/i;
let ventana = null, base = '', listo = false, pendiente = [], cerrando = false;

if (process.env.WC_DATOS) app.setPath('userData', process.env.WC_DATOS); // solo para las pruebas
const deArgs = l => l.slice(1).filter(a => !a.startsWith('-') && ABRE.test(a) && fs.existsSync(a));

if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', (e, args, dir) => {
  if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); }
  deArgs(args.map((a, i) => i && !a.startsWith('-') ? path.resolve(dir, a) : a)).forEach(abrir);
});

function servidor(puerto) {
  return new Promise((resolver, rechazar) => {
    const s = http.createServer((req, res) => {
      // Otra página web no puede leer nada de aquí
      if (!/^localhost(:\d+)?$/.test(req.headers.host || '')) { res.writeHead(403); res.end(); return; }
      let ruta; try { ruta = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { res.writeHead(400); res.end(); return; }
      if (ruta === '/') ruta = '/index.html';
      const archivo = path.normalize(path.join(RAIZ, ruta));
      if (!archivo.startsWith(RAIZ + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(archivo, (e, datos) => {
        if (e) { res.writeHead(404); res.end('No encontrado'); return; }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        res.end(datos);
      });
    });
    s.once('error', rechazar); s.listen(puerto, 'localhost', () => resolver(s.address().port));
  });
}

const enPagina = c => ventana ? ventana.webContents.executeJavaScript(c, true) : Promise.resolve();
const aviso = t => enPagina('window.WCLegal&&WCLegal.dice(' + JSON.stringify(t) + ')').catch(() => {});

// "Abrir con WC Legal": se lee aquí y se le pasa a la página
async function abrir(archivo) {
  if (!listo) { pendiente.push(archivo); return; }
  try {
    if ((await fs.promises.stat(archivo)).size > MAX) return aviso('Ese archivo es demasiado grande');
    const f = { name: path.basename(archivo), base64: (await fs.promises.readFile(archivo)).toString('base64') };
    await enPagina('WCLegal.abre(' + JSON.stringify(f) + ')');
  } catch (e) { aviso('No se pudo abrir ' + path.basename(archivo)); }
}

// Lo que la página abre afuera. Las páginas de pago y de privacidad están en el sitio web
function afuera(url) {
  if (url.startsWith(base)) { const r = url.slice(base.length); url = /^(pagar|privacidad)\//.test(r) ? SITIO + 'wc-editorpro/' + r : /^matriz-contable-app\//.test(r) ? SITIO + r : ''; }
  if (/^(https?|mailto|tel):/i.test(url)) shell.openExternal(url);
}

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1366, height: 860, minWidth: 420, minHeight: 560, show: false, title: 'WC Legal', icon: ICONO, autoHideMenuBar: true, backgroundColor: '#c8c8cc',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true, additionalArguments: ['--wc-v=' + app.getVersion()] }
  });
  const w = ventana.webContents;
  ventana.once('ready-to-show', () => { if (!process.env.WC_DATOS) ventana.maximize(); ventana.show(); });
  w.setWindowOpenHandler(({ url }) => { afuera(url); return { action: 'deny' }; });
  w.on('will-navigate', (e, url) => { if (url.split('#')[0] === base) return; e.preventDefault(); afuera(url); });
  ventana.on('page-title-updated', e => e.preventDefault());
  w.on('did-start-loading', () => { listo = false; });
  // La página avisa que terminó de abrir (también después de la contraseña, si tiene)
  w.on('did-finish-load', () => { enPagina(`new Promise(s=>{const v=()=>document.documentElement.dataset.listo?s(1):setTimeout(v,150);v()})`).then(() => { listo = true; const l = pendiente; pendiente = []; l.forEach(abrir); }).catch(() => {}); });
  // Antes de cerrar se termina de guardar
  ventana.on('close', e => {
    if (cerrando) return; e.preventDefault();
    Promise.race([enPagina('window.WCLegal?WCLegal.guarda():true'), new Promise(r => setTimeout(r, 4000, null))]).catch(() => null).then(ok => {
      if (ok === false && dialog.showMessageBoxSync(ventana, { type: 'warning', buttons: ['Volver', 'Cerrar sin guardar'], defaultId: 0, cancelId: 0, title: 'WC Legal', message: 'El último cambio no se pudo guardar.', detail: 'Exportá una copia en Word antes de cerrar.' }) === 0) return;
      cerrando = true; if (ventana) ventana.close();
    });
  });
  ventana.on('closed', () => { ventana = null; });
  ventana.loadURL(base);
}

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Archivo', submenu: [{ label: 'Abrir…', accelerator: 'Ctrl+O', click: async () => { const r = await dialog.showOpenDialog(ventana, { properties: ['openFile', 'multiSelections'], filters: [{ name: 'Documentos', extensions: ['docx', 'pdf', 'rtf', 'txt', 'html', 'htm', 'md', 'csv'] }] }); if (!r.canceled) for (const f of r.filePaths) await abrir(f); } }, { type: 'separator' }, { label: 'Salir', role: 'quit' }] },
    { label: 'Editar', submenu: [{ label: 'Cortar', role: 'cut' }, { label: 'Copiar', role: 'copy' }, { label: 'Pegar', role: 'paste' }, { label: 'Pegar sin formato', role: 'pasteAndMatchStyle' }, { label: 'Seleccionar todo', role: 'selectAll' }] },
    { label: 'Ver', submenu: [{ label: 'Acercar', role: 'zoomIn' }, { label: 'Alejar', role: 'zoomOut' }, { label: 'Tamaño normal', role: 'resetZoom' }, { type: 'separator' }, { label: 'Pantalla completa', role: 'togglefullscreen' }, { label: 'Herramientas de desarrollo', role: 'toggleDevTools' }] },
    { label: 'Ayuda', submenu: [{ label: 'Abrir la página web', click: () => shell.openExternal(SITIO + 'wc-editorpro/') }, { label: 'Acerca de WC Legal', click: () => dialog.showMessageBox(ventana, { type: 'info', title: 'WC Legal', message: 'WC Legal', detail: 'Versión ' + app.getVersion() + ' para Windows.\nTus documentos se guardan en este equipo.' }) }] }
  ]));
}

app.whenReady().then(async () => {
  let puerto;
  try { puerto = await servidor(PUERTO); }
  catch (e) {
    // Con otro puerto no se verían los documentos y parecería que se perdieron: mejor no abrir
    dialog.showErrorBox('WC Legal', 'Otro programa está usando el puerto ' + PUERTO + ', que WC Legal necesita para mostrar tus documentos.\n\nTus documentos están bien. Reiniciá el equipo y volvé a abrir WC Legal.');
    app.exit(1); return;
  }
  base = 'http://localhost:' + puerto + '/';
  const s = session.defaultSession, PERM = new Set(['clipboard-sanitized-write', 'clipboard-read', 'media', 'fullscreen', 'persistent-storage']);
  s.setPermissionRequestHandler((w, p, r) => r(PERM.has(p) && w.getURL().startsWith(base)));
  s.setPermissionCheckHandler((w, p, o) => PERM.has(p) && String(o || '').startsWith(base.slice(0, -1)));
  try { const l = s.availableSpellCheckerLanguages.filter(x => /^es(-(419|MX))?$/.test(x)); if (l.length) s.setSpellCheckerLanguages(l.slice(0, 1)); } catch (e) { /* sin corrector del sistema */ }
  s.on('will-download', (e, d) => {
    const n = d.getFilename().replace(/[\\/:*?"<>|]/g, ' ');
    if (process.env.WC_DATOS) d.setSavePath(path.join(process.env.WC_DATOS, n)); else d.setSaveDialogOptions({ defaultPath: path.join(app.getPath('documents'), n) });
    d.once('done', (x, st) => { if (st === 'completed') aviso('Guardado: ' + path.basename(d.getSavePath())); else if (st === 'interrupted') aviso('No se pudo guardar el archivo'); });
  });
  menu(); pendiente = deArgs(process.argv); crearVentana();
});
app.on('window-all-closed', () => app.quit());
