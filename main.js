const { app, BrowserWindow, Menu, session, ipcMain } = require('electron');
const path = require('path');

let win;
if (app.isPackaged) app.setPath('userData', path.join(app.getPath('appData'), 'Арена')); // збереження спільні з версією, запущеною з коду
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    // Грі не потрібен інтернет, тому мережа повністю вимкнена
    session.defaultSession.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(file|data|blob|devtools):/.test(d.url) }));
    win = new BrowserWindow({ width: 1280, height: 760, minWidth: 420, minHeight: 560, title: 'Арена', backgroundColor: '#e9b98a',
      icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    const full = () => win.setFullScreen(!win.isFullScreen()), tell = () => win.webContents.send('full', win.isFullScreen());
    ipcMain.on('full', full); win.on('enter-full-screen', tell); win.on('leave-full-screen', tell);
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, input) => {
      if (input.type === 'keyDown' && input.key === 'F11') { full(); e.preventDefault(); }
    });
    win.loadFile('index.html');
  });
  app.on('window-all-closed', () => app.quit());
}
