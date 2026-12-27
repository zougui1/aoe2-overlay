import fs from "node:fs";
import path from "node:path";
import {
  loadHotkeySettings,
  saveHotkeySettings,
} from "../settings/settingsStore";
import { findHotkeyFile, getHotkeyFolder } from "./findHotkeyFile";
import { getProfileFiles, readProfile } from "./hotkeyFile";
import type { GameHotkeys } from "./types";

type ChangeListener = (changes: Partial<GameHotkeys>) => void;

const WATCH_INTERVAL = 1000;

const unreadState = {
  hotkeys: [],
  readAt: null,
  error: null,
  missingFile: null,
};

let gameHotkeys: GameHotkeys = { file: null, ...unreadState, selected: [] };
let watchedFiles: string[] = [];
let notify: ChangeListener = () => {};

function change(changes: Partial<GameHotkeys>) {
  gameHotkeys = { ...gameHotkeys, ...changes };
  notify(changes);
}

function save() {
  const { file, selected } = gameHotkeys;

  saveHotkeySettings({ file, selected });
}

function read(file: string): Partial<GameHotkeys> {
  try {
    return { ...readProfile(file), readAt: Date.now(), error: null };
  } catch (error) {
    // Keep the previous hotkeys, the game may be in the middle of writing the file.
    return { error: (error as Error).message };
  }
}

function reload() {
  if (gameHotkeys.file) {
    change(read(gameHotkeys.file));
  }
}

export function stopGameHotkeys() {
  for (const file of watchedFiles) {
    fs.unwatchFile(file, reload);
  }

  watchedFiles = [];
}

function watch(file: string) {
  stopGameHotkeys();

  const { main, base } = getProfileFiles(file);

  watchedFiles = base ? [main, base] : [main];

  // Polling, because fs.watch loses track of files that get replaced.
  for (const watchedFile of watchedFiles) {
    fs.watchFile(watchedFile, { interval: WATCH_INTERVAL }, reload);
  }
}

function open(file: string) {
  watch(file);
  change({ file, ...unreadState, ...read(file) });
}

/** The listener only receives the fields that changed. */
export function startGameHotkeys(listener: ChangeListener) {
  notify = listener;

  const { file, selected } = loadHotkeySettings();

  gameHotkeys = { ...gameHotkeys, selected };

  if (file) {
    open(file);
  } else {
    detectHotkeyFile();
  }
}

/** Returns whether a file was found. */
export function detectHotkeyFile(): boolean {
  const file = findHotkeyFile();

  if (!file) {
    return false;
  }

  open(file);
  save();

  return true;
}

export function refreshGameHotkeys() {
  if (gameHotkeys.file) {
    reload();
  } else {
    detectHotkeyFile();
  }
}

/** Returns an error message, or null on success. */
export function setHotkeyFile(file: string): string | null {
  try {
    readProfile(file);
  } catch (error) {
    return (error as Error).message;
  }

  open(getProfileFiles(file).main);
  save();

  return null;
}

export function setSelectedHotkeys(selected: number[]) {
  change({ selected });
  save();
}

export function getGameHotkeys(): GameHotkeys {
  return gameHotkeys;
}

/** The folder the file picker starts in. */
export function getPickerPath(): string {
  if (gameHotkeys.file) {
    return path.dirname(gameHotkeys.file);
  }

  return getHotkeyFolder();
}
