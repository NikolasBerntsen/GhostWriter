const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  typeChar: (char) => ipcRenderer.send('type-char', char),
  pressKey: (key) => ipcRenderer.send('press-key', key),
  onTriggerMacro: (callback) => {
    const subscription = (event, ...args) => callback(...args);
    ipcRenderer.on('trigger-macro-start', subscription);
    // Return a cleanup function
    return () => ipcRenderer.removeListener('trigger-macro-start', subscription);
  }
});