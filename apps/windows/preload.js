// Le dice a la página que está dentro del programa de Windows. No le da acceso a nada más del equipo.
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('WCAPP', { so: 'windows', v: (process.argv.find(a => a.startsWith('--wc-v=')) || '--wc-v=').slice(7) });
