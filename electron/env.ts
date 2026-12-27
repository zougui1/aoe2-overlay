import path from "node:path";
import { fileURLToPath } from "node:url";

// Everything is bundled into dist-electron/main.js, so this is dist-electron.
const currentDir = path.dirname(fileURLToPath(import.meta.url));

process.env.APP_ROOT = path.join(currentDir, "..");

// Bracket notation keeps vite:define from replacing it at build time.
export const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
export const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
export const PRELOAD_PATH = path.join(currentDir, "preload.mjs");

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, "public")
  : RENDERER_DIST;

export const ICON_PATH = path.join(
  process.env.VITE_PUBLIC,
  "electron-vite.svg",
);
