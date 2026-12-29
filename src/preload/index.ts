import { contextBridge, ipcRenderer } from 'electron';
import type { Api } from '@shared/ipc-types';

const listen =
  <T>(channel: string) =>
  (listener: (value: T) => void) => {
    const forward = (_event: unknown, value: T) => listener(value);
    ipcRenderer.on(channel, forward);
    return () => {
      ipcRenderer.removeListener(channel, forward);
    };
  };

const api: Api = {
  app: {
    info: () => ipcRenderer.invoke('app:info'),
    showIntro: () => ipcRenderer.invoke('app:showIntro'),
    finishIntro: (firstTask) => ipcRenderer.invoke('app:finishIntro', firstTask),
    onIntroEnded: listen('app:introEnded'),
    onBeforeClose: (save) =>
      listen('app:beforeClose')(() => {
        void save().finally(() => ipcRenderer.invoke('app:readyToClose'));
      }),
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    toggleMaximize: () => ipcRenderer.invoke('window:toggleMaximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
    onMaximizedChange: listen('window:maximized'),
  },
  projects: {
    list: () => ipcRenderer.invoke('projects:list'),
    create: (project) => ipcRenderer.invoke('projects:create', project),
    open: (id) => ipcRenderer.invoke('projects:open', id),
    save: (project) => ipcRenderer.invoke('projects:save', project),
    rename: (id, name) => ipcRenderer.invoke('projects:rename', { id, name }),
    duplicate: (id) => ipcRenderer.invoke('projects:duplicate', id),
    remove: (id) => ipcRenderer.invoke('projects:remove', id),
    openFile: () => ipcRenderer.invoke('projects:openFile'),
    saveFile: (id) => ipcRenderer.invoke('projects:saveFile', id),
    savePicture: (name, png) => ipcRenderer.invoke('projects:savePicture', { name, png }),
  },
  tools: {
    compile: (code, kind, board) => ipcRenderer.invoke('tools:compile', { code, kind, board }),
    cancel: () => ipcRenderer.invoke('tools:cancel'),
    exportSketch: (sketch) => ipcRenderer.invoke('tools:export', sketch),
  },
  board: {
    list: () => ipcRenderer.invoke('board:list'),
    onChange: listen('board:list'),
    upload: (code, port, board) => ipcRenderer.invoke('board:upload', { code, port, board }),
    onProgress: listen('board:progress'),
    openSerial: (port, speed) => ipcRenderer.invoke('board:openSerial', { port, speed }),
    closeSerial: () => ipcRenderer.invoke('board:closeSerial'),
    sendSerial: (text) => ipcRenderer.invoke('board:sendSerial', text),
    onSerial: listen('board:serial'),
    installDriver: () => ipcRenderer.invoke('board:installDriver'),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (patch) => ipcRenderer.invoke('settings:update', patch),
  },
};

contextBridge.exposeInMainWorld('api', api);
