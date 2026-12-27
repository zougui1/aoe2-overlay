import type { GameHotkey } from "@main/features/game-hotkeys/types";
import { memo } from "react";
import { getHotkeyName } from "../data/hotkeyGroups";
import type { ListedGroup } from "../lib/hotkeyList";
import { HotkeyBindings } from "./HotkeyBindings";

type Props = {
  group: ListedGroup;
  expanded: boolean;
  /** Prevents the group from being collapsed. */
  locked: boolean;
  selected: Set<number>;
  onToggle: (id: number) => void;
  onToggleGroup: (title: string) => void;
};

export const HotkeyGroupSection = memo(function HotkeyGroupSection({
  group,
  expanded,
  locked,
  selected,
  onToggle,
  onToggleGroup,
}: Props) {
  const selectedCount = group.hotkeys.filter((hotkey) => {
    return selected.has(hotkey.id);
  }).length;

  return (
    <section className="overflow-hidden rounded-md bg-white/5 ring-1 ring-white/10">
      <h3>
        <button
          onClick={() => onToggleGroup(group.title)}
          disabled={locked}
          aria-expanded={expanded}
          className="flex w-full items-center gap-2 px-2.5 py-2 text-left enabled:hover:bg-white/5"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`size-3 shrink-0 text-white/60 ${expanded ? "rotate-90" : ""}`}
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
          <span className="min-w-0 flex-1 truncate text-[11px] font-bold tracking-wider text-amber-300 uppercase">
            {group.title}
          </span>
          <span className="shrink-0 text-[11px] text-white/60 tabular-nums">
            {selectedCount > 0 && (
              <span className="text-amber-200">
                {selectedCount} selected ·{" "}
              </span>
            )}
            {group.hotkeys.length}
          </span>
        </button>
      </h3>

      {expanded && (
        <ul className="border-t border-white/10 py-0.5">
          {group.hotkeys.map((hotkey) => (
            <HotkeyRow
              key={hotkey.id}
              hotkey={hotkey}
              selected={selected.has(hotkey.id)}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </section>
  );
});

type HotkeyRowProps = {
  hotkey: GameHotkey;
  selected: boolean;
  onToggle: (id: number) => void;
};

const HotkeyRow = memo(function HotkeyRow({
  hotkey,
  selected,
  onToggle,
}: HotkeyRowProps) {
  const name = getHotkeyName(hotkey.id);

  return (
    <li>
      <label
        className={`flex cursor-pointer items-center gap-2 px-2.5 py-1 text-[13px] ${selected ? "bg-amber-300/15" : "hover:bg-white/5"}`}
      >
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggle(hotkey.id)}
          className="size-3.5 shrink-0 accent-amber-400"
        />
        <span title={name} className="min-w-0 flex-1 truncate">
          {name}
        </span>
        <HotkeyBindings bindings={hotkey.bindings} />
      </label>
    </li>
  );
});
