const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ncpUpdater', {
  startDownload: (url) => ipcRenderer.invoke('update:start-download', url),
  cancelDownload: () => ipcRenderer.send('update:cancel'),
  installAndRestart: () => ipcRenderer.invoke('update:install'),
  onProgress: (callback) => {
    const handler = (_event, payload) => {
      if (typeof callback === 'function') callback(payload);
    };
    ipcRenderer.on('update:progress', handler);
    return () => ipcRenderer.removeListener('update:progress', handler);
  },
});
