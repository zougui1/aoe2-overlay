import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getProfileFiles } from "./hotkeyFile";

const STEAM_APP_ID = "813780";
const GAME_FOLDER = path.join("Games", "Age of Empires 2 DE");

const STEAM_FOLDERS = [
  ".local/share/Steam",
  ".steam/steam",
  ".var/app/com.valvesoftware.Steam/.local/share/Steam",
  "snap/steam/common/.local/share/Steam",
];

type HotkeyFile = {
  file: string;
  outdated: boolean;
  modifiedAt: number;
};

function listFolder(folder: string): fs.Dirent[] {
  try {
    return fs.readdirSync(folder, { withFileTypes: true });
  } catch {
    return [];
  }
}

function readLibraryPaths(steamFolder: string): string[] {
  const file = path.join(steamFolder, "steamapps/libraryfolders.vdf");

  try {
    const content = fs.readFileSync(file, "utf8");

    return Array.from(
      content.matchAll(/"path"\s+"([^"]+)"/g),
      ([, library]) => {
        return library;
      },
    );
  } catch {
    // Steam isn't installed there.
    return [];
  }
}

function getSteamLibraries(): string[] {
  const steamFolders = STEAM_FOLDERS.map((folder) => {
    return path.join(os.homedir(), folder);
  });

  return [
    ...new Set([...steamFolders, ...steamFolders.flatMap(readLibraryPaths)]),
  ];
}

function getGameFolders(): string[] {
  if (process.platform !== "linux") {
    return [path.join(os.homedir(), GAME_FOLDER)];
  }

  // Proton keeps a Windows user folder per game.
  return getSteamLibraries().map((library) => {
    return path.join(
      library,
      "steamapps/compatdata",
      STEAM_APP_ID,
      "pfx/drive_c/users/steamuser",
      GAME_FOLDER,
    );
  });
}

function getModifiedAt(file: string | null): number {
  if (!file) {
    return 0;
  }

  return fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0;
}

function getProfileFolders(gameFolder: string): string[] {
  return listFolder(gameFolder).map((account) => {
    return path.join(gameFolder, account.name, "profile");
  });
}

function listHotkeyFiles(profileFolder: string): string[] {
  return listFolder(profileFolder)
    .filter((entry) => entry.isFile() && /\.hk[pi]$/i.test(entry.name))
    .map((entry) => path.join(profileFolder, entry.name));
}

function describeHotkeyFile(file: string): HotkeyFile {
  const { main, base } = getProfileFiles(file);

  return {
    file,
    // Older versions of the game used .hki files and they're never cleaned up.
    outdated: /\.hki$/i.test(file),
    modifiedAt: Math.max(getModifiedAt(main), getModifiedAt(base)),
  };
}

/** Finds the hotkey file that was changed last, across all the Steam accounts. */
export function findHotkeyFile(): string | null {
  const files = getGameFolders()
    .flatMap(getProfileFolders)
    .flatMap(listHotkeyFiles)
    .map(describeHotkeyFile)
    .sort((a, b) => {
      if (a.outdated !== b.outdated) {
        return a.outdated ? 1 : -1;
      }

      return b.modifiedAt - a.modifiedAt;
    });

  return files[0]?.file ?? null;
}

/** The game's folder if there's one, the home folder otherwise. */
export function getHotkeyFolder(): string {
  const gameFolder = getGameFolders().find((folder) => fs.existsSync(folder));

  return gameFolder ?? os.homedir();
}
