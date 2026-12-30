const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ncpWidget', {
  openMain: () => ipcRenderer.send('widget:open-main'),
  hideWidget: () => ipcRenderer.send('widget:hide'),
  togglePin: () => ipcRenderer.invoke('widget:toggle-pin'),
});
