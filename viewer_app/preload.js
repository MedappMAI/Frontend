const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('viewerTheme', {
  isDark: () => ipcRenderer.sendSync('viewer-theme:get'),
  setDark: (enabled) => ipcRenderer.send('viewer-theme:set', enabled)
});

contextBridge.exposeInMainWorld('viewerApi', {
  getDatabaseVersion: () => ipcRenderer.invoke('viewer-api:database-version')
});
