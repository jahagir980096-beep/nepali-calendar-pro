const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ncpWidget', {
  openMain: () => ipcRenderer.send('widget:open-main'),
  hideWidget: () => ipcRenderer.send('widget:hide'),
  togglePin: () => ipcRenderer.invoke('widget:toggle-pin'),
  dragStart: () => ipcRenderer.send('widget:drag-start'),
  dragMove: () => ipcRenderer.send('widget:drag-move'),
  dragEnd: () => ipcRenderer.send('widget:drag-end'),
});
