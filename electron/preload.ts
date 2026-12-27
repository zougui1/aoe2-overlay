import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args;

    const callback: typeof listener = (event, ...args) => {
      listener(event, ...args);
    };

    ipcRenderer.on(channel, callback);

    return () => ipcRenderer.off(channel, callback);
  },

  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...rest] = args;

    return ipcRenderer.send(channel, ...rest);
  },

  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...rest] = args;

    return ipcRenderer.invoke(channel, ...rest);
  },
});
