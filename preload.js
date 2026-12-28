// Єдине, що гра може попросити у програми: перемкнути повний екран
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', { full: () => ipcRenderer.send('full'), onFull: f => ipcRenderer.on('full', (e, on) => f(on)) });
