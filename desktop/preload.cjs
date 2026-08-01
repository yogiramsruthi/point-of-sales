const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('posDesktop', {
  runtime: 'electron'
});
