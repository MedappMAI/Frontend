const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('viewerTheme', {
  isDark: () => ipcRenderer.sendSync('viewer-theme:get'),
  setDark: (enabled) => ipcRenderer.send('viewer-theme:set', enabled)
});
