const { app, BrowserWindow, ipcMain } = require('electron/main')

const fs = require('node:fs');
const path = require('node:path');

const iconPath = path.join(__dirname, "assets", "icon.png");
let darkTheme = false;

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    icon: iconPath,
    webPreferences: { preload: path.join(__dirname, "preload.js") }
  })
  // win.webContents.openDevTools()
  win.setMenuBarVisibility(false)

  win.loadFile('docmain/index.html')
}

app.whenReady().then(() => {
  app.dock?.setIcon(iconPath);
  const themePath = path.join(app.getPath('userData'), 'viewer-theme');
  try {
    darkTheme = fs.readFileSync(themePath, 'utf8') === 'dark';
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(error);
  }

  ipcMain.on('viewer-theme:get', (event) => {
    event.returnValue = darkTheme;
  });
  ipcMain.on('viewer-theme:set', (_event, enabled) => {
    if (typeof enabled !== 'boolean') return;
    darkTheme = enabled;
    try {
      fs.writeFileSync(themePath, enabled ? 'dark' : 'light');
    } catch (error) {
      console.error(error);
    }
  });

  ipcMain.handle('viewer-api:database-version', async () => {
    const response = await fetch('http://185.246.118.249:8000/v1/database/version', {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { version, loaded_at } = await response.json();
    return { version, loaded_at };
  });

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})