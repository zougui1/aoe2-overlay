import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import electron from "vite-plugin-electron/simple";

// Keep in sync with the paths of tsconfig.json.
const resolve = {
  alias: {
    "@": path.join(import.meta.dirname, "src"),
    "@main": path.join(import.meta.dirname, "electron"),
  },
};

export default defineConfig({
  resolve,
  plugins: [
    react(),
    tailwindcss(),
    electron({
      // The main process and preload builds don't inherit the config above.
      main: {
        entry: "electron/main.ts",
        // The overlays don't work on Wayland, see scripts/forceX11.cjs. The other
        // platforms ignore the flag.
        onstart: async ({ startup }) => {
          await startup([".", "--no-sandbox", "--ozone-platform=x11"]);
        },
        vite: { resolve },
      },
      preload: {
        input: path.join(import.meta.dirname, "electron/preload.ts"),
        vite: { resolve },
      },
      // https://github.com/electron-vite/vite-plugin-electron-renderer/issues/78#issuecomment-2053600808
      renderer: process.env.NODE_ENV === "test" ? undefined : {},
    }),
  ],
});
