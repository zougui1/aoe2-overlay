/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string;
    /** /dist/ or /public/ */
    VITE_PUBLIC: string;
  }
}

// Exposed by preload.ts.
interface Window {
  ipcRenderer: Omit<import("electron").IpcRenderer, "on"> & {
    /** Returns a function that removes the listener. */
    on(...args: Parameters<import("electron").IpcRenderer["on"]>): () => void;
  };
}
