const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mtgaAPI', {
  // File operations
  parseLog: (logPath) => ipcRenderer.invoke('parse-log', logPath),
  findDefaultLog: () => ipcRenderer.invoke('find-default-log'),
  selectLogFile: () => ipcRenderer.invoke('select-log-file'),
  
  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('window-control', 'minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window-control', 'maximize'),
  closeWindow: () => ipcRenderer.invoke('window-control', 'close'),
  
  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Events
  on: (channel, callback) => {
    ipcRenderer.on(channel, (event, ...args) => callback(...args));
  }
});

// Exponha apenas o que for necessário
contextBridge.exposeInMainWorld('isElectron', true);