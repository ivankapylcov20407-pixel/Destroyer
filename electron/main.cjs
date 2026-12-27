const { app, BrowserWindow, Menu } = require('electron');
// No application menu: its Ctrl+R / Ctrl+W accelerators reload or close the game mid-play (Ctrl is the crouch key).
Menu.setApplicationMenu(null);
const path = require('node:path');
function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 600,
    title: 'DESTROYER // GREYBOX', backgroundColor: '#111315', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  const pause = () => win.webContents.executeJavaScript('window.__pauseGame && window.__pauseGame()').catch(() => {});
  win.on('blur', pause);
  win.on('minimize', pause);
}
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
