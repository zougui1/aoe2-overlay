import type { GameHotkeys } from "@main/features/game-hotkeys/types";
import { CloseIcon } from "@/shared/components/CloseIcon";
import { getHotkeyName } from "../data/hotkeyGroups";
import { HotkeyBindings } from "./HotkeyBindings";

type Props = {
  gameHotkeys: GameHotkeys;
  onRemove: (id: number) => void;
  onClear: () => void;
};

export function SelectedHotkeys({ gameHotkeys, onRemove, onClear }: Props) {
  const { hotkeys, readAt, selected } = gameHotkeys;

  return (
    <section
      aria-labelledby="selected-hotkeys-title"
      className="border-b border-white/10 bg-black/20 p-2"
    >
      <header className="flex items-center justify-between px-2 pb-1">
        <h3
          id="selected-hotkeys-title"
          className="text-[11px] font-bold tracking-wider text-amber-300 uppercase"
        >
          Shown in the overlay ({selected.length})
        </h3>
        {selected.length > 0 && (
          <button
            onClick={onClear}
            className="rounded px-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white"
          >
            Clear all
          </button>
        )}
      </header>

      {selected.length === 0 ? (
        <p className="px-2 py-1 text-[13px] text-white/60">
          Tick hotkeys in the list below to show them in the overlay
        </p>
      ) : (
        <ul className="scrollbar grid max-h-44 grid-cols-2 gap-1 overflow-y-auto">
          {selected.map((id) => (
            <li
              key={id}
              className="flex items-center gap-2 rounded-md bg-amber-300/15 py-1 pr-1 pl-2.5 text-[13px]"
            >
              <span
                title={getHotkeyName(id)}
                className="min-w-0 flex-1 truncate font-semibold"
              >
                {getHotkeyName(id)}
              </span>
              {readAt && (
                <HotkeyBindings
                  bindings={
                    hotkeys.find((hotkey) => hotkey.id === id)?.bindings
                  }
                />
              )}
              <button
                onClick={() => onRemove(id)}
                aria-label={`Remove ${getHotkeyName(id)}`}
                className="shrink-0 rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <CloseIcon strokeWidth={2.5} className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
