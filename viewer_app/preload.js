const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('viewerTheme', {
  isDark: () => ipcRenderer.sendSync('viewer-theme:get'),
  setDark: (enabled) => ipcRenderer.send('viewer-theme:set', enabled)
});

contextBridge.exposeInMainWorld('viewerApi', {
  getObjects: () => ipcRenderer.invoke('viewer-api:objects'),
  checkInteractions: (names) => ipcRenderer.invoke('viewer-api:check', names),
  getSource: () => ipcRenderer.invoke('viewer-source:get'),
  chooseDatabase: () => ipcRenderer.invoke('viewer-source:choose'),
  saveSource: (mode, file) => ipcRenderer.invoke('viewer-source:save', mode, file),
  getDatabaseVersion: () => ipcRenderer.invoke('viewer-api:database-version')
});
