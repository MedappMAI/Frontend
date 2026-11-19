const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('database', {
    selectObjectType: (message) => ipcRenderer.invoke('select-object-type', message),
    open: () => ipcRenderer.invoke('open-database'),
    new: () => ipcRenderer.invoke('new-database'),
    save: () => ipcRenderer.invoke('save-database'),
    getAllInteractions: () => ipcRenderer.invoke('get-all-interactions'),
    getInteractionComponents: (id) => ipcRenderer.invoke('get-interaction-components', id),
    getObjectByName: (name) => ipcRenderer.invoke('get-object-by-name', name),
    setComment: (id, comment) => ipcRenderer.invoke('set-comment', id, comment),
    setLevel: (id, level) => ipcRenderer.invoke('set-level', id, level),
    createInteraction: (comment, level) => ipcRenderer.invoke('create-interaction', comment, level),
    createInteractionWithID: (id, comment, level) => ipcRenderer.invoke('create-interaction-with-id', id, comment, level),
    createObject: (name, type) => ipcRenderer.invoke('create-object', name, type),
    createInteractionObject: (interactionID, objectID) => ipcRenderer.invoke('create-interaction-object', interactionID, objectID),
    deleteInteraction: (id) => ipcRenderer.invoke('delete-interaction', id),
    deleteObject: (id) => ipcRenderer.invoke('delete-object', id),
    deleteInteractionObjectsByInteractionID: (id) => ipcRenderer.invoke('delete-interaction-objects-by-interaction-id', id),
});
contextBridge.exposeInMainWorld('editorTheme', {
    isDark: () => ipcRenderer.sendSync('editor-theme:get'),
    setDark: (enabled) => ipcRenderer.send('editor-theme:set', enabled)
});
