import fs from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import type { GameHotkey, HotkeyBinding } from "./types";

type RawHotkey = {
  id: number;
  binding: HotkeyBinding;
};

type ProfileFiles = {
  main: string;
  base: string | null;
};

type Profile = {
  hotkeys: GameHotkey[];
  missingFile: string | null;
};

// Real files are only a few KB, around 35KB once decompressed.
const MAX_FILE_SIZE = 1024 * 1024;
const MAX_CONTENT_SIZE = 8 * 1024 * 1024;

// Layout of a hotkey: key code (int32), string id (int32), ctrl, alt, shift and
// a trailing byte that's always 0.
const HOTKEY_SIZE = 12;

const VERSION_SIZE = 4;

const HOTKEY_START = Buffer.from("GroupHeaderGuard");
const HOTKEY_END = Buffer.from("HandlerBaseGroupEnd");

function readHotkey(data: Buffer, offset: number): RawHotkey {
  return {
    id: data.readInt32LE(offset + 4),
    binding: {
      keyCode: data.readInt32LE(offset),
      ctrl: data[offset + 8] !== 0,
      alt: data[offset + 9] !== 0,
      shift: data[offset + 10] !== 0,
    },
  };
}

/** Since version 4.32, each hotkey is surrounded by two markers. */
function parseMarkedHotkeys(data: Buffer): RawHotkey[] {
  const hotkeys: RawHotkey[] = [];
  let marker = data.indexOf(HOTKEY_START);

  while (marker !== -1) {
    const start = marker + HOTKEY_START.length;
    const end = start + HOTKEY_SIZE;
    const endMarker = data.subarray(end, end + HOTKEY_END.length);

    if (!endMarker.equals(HOTKEY_END)) {
      throw new Error("Unexpected hotkey size");
    }

    hotkeys.push(readHotkey(data, start));
    marker = data.indexOf(HOTKEY_START, end);
  }

  return hotkeys;
}

/**
 * Older versions only contain lists of hotkeys, each prefixed by its length. The
 * number of lists comes first, except in Base.hkp where a few lists precede it.
 */
function parseHotkeyLists(data: Buffer, listsBeforeCount: number): RawHotkey[] {
  const hotkeys: RawHotkey[] = [];
  let offset = VERSION_SIZE;

  function readCount(): number {
    const count = data.readUInt32LE(offset);

    offset += 4;

    return count;
  }

  function readList() {
    const count = readCount();
    const end = offset + count * HOTKEY_SIZE;

    if (end > data.length) {
      throw new Error("Unexpected list size");
    }

    while (offset < end) {
      hotkeys.push(readHotkey(data, offset));
      offset += HOTKEY_SIZE;
    }
  }

  function readLists(count: number) {
    for (let i = 0; i < count; i++) {
      readList();
    }
  }

  readLists(listsBeforeCount);
  readLists(readCount());

  if (offset !== data.length) {
    throw new Error("Unexpected file size");
  }

  return hotkeys;
}

function parseContent(data: Buffer): RawHotkey[] {
  if (data.includes(HOTKEY_START)) {
    return parseMarkedHotkeys(data);
  }

  // Nothing in the file tells which kind it is.
  try {
    return parseHotkeyLists(data, 0);
  } catch {
    return parseHotkeyLists(data, 3);
  }
}

/** Throws when the content isn't a hotkey file. */
export function parseHotkeys(content: Buffer): RawHotkey[] {
  const data = inflateRawSync(content, { maxOutputLength: MAX_CONTENT_SIZE });
  const hotkeys = parseContent(data);

  if (hotkeys.length === 0) {
    throw new Error("No hotkeys");
  }

  // The game ignores entries without a valid id.
  return hotkeys.filter(({ id }) => id > 0);
}

function isFile(file: string): boolean {
  return fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
}

/**
 * Profiles are split between <profile>.hkp and <profile>/Base.hkp. Returns both,
 * whichever of the two is given.
 */
export function getProfileFiles(file: string): ProfileFiles {
  const { dir, name, ext } = path.parse(file);

  // The old format has everything in a single file.
  if (ext.toLowerCase() === ".hki") {
    return { main: file, base: null };
  }

  const base = path.join(dir, name, "Base.hkp");

  if (!isFile(base)) {
    const main = `${dir}.hkp`;

    if (isFile(main)) {
      return { main, base: file };
    }
  }

  return { main: file, base };
}

function readHotkeyFile(file: string): RawHotkey[] {
  if (fs.statSync(file).size > MAX_FILE_SIZE) {
    throw new Error("Too big for a hotkey file");
  }

  return parseHotkeys(fs.readFileSync(file));
}

function isMissingFileError(error: unknown): boolean {
  return (error as NodeJS.ErrnoException).code === "ENOENT";
}

/** The errors it throws are meant to be shown to the user. */
export function readProfile(profileFile: string): Profile {
  const { main, base } = getProfileFiles(profileFile);
  const files = base ? [main, base] : [main];
  const bindingsById = new Map<number, HotkeyBinding[]>();
  let missingFile: string | null = null;

  for (const file of files) {
    let hotkeys: RawHotkey[];

    try {
      hotkeys = readHotkeyFile(file);
    } catch (error) {
      const isMissing = isMissingFileError(error);

      // Half of the hotkeys is better than none.
      if (file === base && isMissing) {
        missingFile = file;
        continue;
      }

      console.error(`Could not read the hotkeys of ${file}`, error);

      throw new Error(
        isMissing
          ? `${file} doesn't exist anymore`
          : `${file} isn't a hotkey file that can be read`,
        { cause: error },
      );
    }

    for (const { id, binding } of hotkeys) {
      const bindings = bindingsById.get(id) ?? [];

      if (binding.keyCode !== 0) {
        bindings.push(binding);
      }

      bindingsById.set(id, bindings);
    }
  }

  const hotkeys = Array.from(bindingsById, ([id, bindings]) => {
    return { id, bindings };
  });

  return { hotkeys, missingFile };
}
