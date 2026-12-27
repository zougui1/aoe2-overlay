import type { GameHotkey } from "@main/features/game-hotkeys/types";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGameHotkeys } from "../hooks/useGameHotkeys";
import { groupHotkeys, searchHotkeys } from "../lib/hotkeyList";
import { HotkeyFileDialog } from "./HotkeyFileDialog";
import { HotkeyGroupList } from "./HotkeyGroupList";
import { SelectedHotkeys } from "./SelectedHotkeys";

// Defined here so they're the same on every render.
const noHotkeys: GameHotkey[] = [];
const noneSelected: number[] = [];

function saveSelected(selected: number[]) {
  window.ipcRenderer.send("set-selected-hotkeys", selected);
}

/** Only keeps the end of the path, the beginning is always the same. */
function getShortPath(file: string): string {
  return file.split(/[\\/]/).slice(-3).join("/");
}

export function GameHotkeySettings() {
  const gameHotkeys = useGameHotkeys();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [showFileDialog, setShowFileDialog] = useState(false);

  const hotkeys = gameHotkeys?.hotkeys ?? noHotkeys;
  const selected = gameHotkeys?.selected ?? noneSelected;

  const groups = useMemo(() => groupHotkeys(hotkeys), [hotkeys]);
  const filtered = useMemo(
    () => searchHotkeys(groups, deferredSearch),
    [groups, deferredSearch],
  );
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // Read through a ref so that toggle never changes, see HotkeyGroupList.
  const selectedRef = useRef(selected);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  const toggle = useCallback((id: number) => {
    const current = selectedRef.current;

    if (current.includes(id)) {
      saveSelected(current.filter((other) => other !== id));
    } else {
      saveSelected([...current, id]);
    }
  }, []);

  if (!gameHotkeys) {
    return null;
  }

  const { file, readAt, error, missingFile } = gameHotkeys;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SelectedHotkeys
        gameHotkeys={gameHotkeys}
        onRemove={toggle}
        onClear={() => saveSelected([])}
      />

      {(error || missingFile) && (
        <p
          role="alert"
          className="border-b border-white/10 bg-red-500/10 px-4 py-2 text-xs break-words text-red-200"
        >
          {error ?? `Some hotkeys are missing: ${missingFile} doesn't exist`}
        </p>
      )}

      {readAt ? (
        <>
          <div className="p-2">
            <input
              type="search"
              aria-label="Search hotkeys"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                // The first Escape clears the search, the next one closes the
                // settings.
                if (event.key === "Escape" && search) {
                  event.stopPropagation();
                  setSearch("");
                }
              }}
              placeholder="Search by name or by keys, like B or Ctrl+Shift+B…"
              className="w-full rounded-md bg-black/40 px-3 py-2 text-sm text-white ring-1 ring-white/15 outline-none placeholder:text-white/50 focus:ring-amber-300/50"
            />
          </div>
          <div className="scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {filtered.length === 0 && (
              <p className="px-2 py-1.5 text-[13px] text-white/60">
                No hotkey matches "{deferredSearch}"
              </p>
            )}
            <HotkeyGroupList
              groups={filtered}
              searching={deferredSearch.trim() !== ""}
              selected={selectedSet}
              onToggle={toggle}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm text-white/80">
            {file
              ? "Your hotkey file couldn't be read."
              : "Your Age of Empires II hotkey file wasn't found."}
          </p>
          <button
            onClick={() => setShowFileDialog(true)}
            className="rounded-md bg-amber-300/15 px-3 py-1.5 text-[13px] font-semibold ring-1 ring-amber-300/40 hover:bg-amber-300/25"
          >
            Load hotkey file…
          </button>
        </div>
      )}

      <footer className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-2 text-xs text-white/60">
        <span title={file ?? undefined} className="min-w-0 truncate">
          {file ? getShortPath(file) : "No hotkey file loaded"}
          {readAt && ` · read at ${new Date(readAt).toLocaleTimeString()}`}
        </span>
        <span className="flex shrink-0 gap-2 font-semibold text-white/80">
          <button
            onClick={() => window.ipcRenderer.send("refresh-game-hotkeys")}
            title="It's also refreshed on its own when the file changes"
            className="rounded-md px-2 py-1 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
          >
            Refresh
          </button>
          <button
            onClick={() => setShowFileDialog(true)}
            className="rounded-md px-2 py-1 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
          >
            {file ? "Change file…" : "Load file…"}
          </button>
        </span>
      </footer>

      {showFileDialog && (
        <HotkeyFileDialog onClose={() => setShowFileDialog(false)} />
      )}
    </div>
  );
}
