import { Switch } from "@/shared/components/Switch";
import { Civ, civs } from "../../data/civs";
import { getFollowers } from "../../lib/draft/editing";
import type { Draft } from "../../lib/draft/types";
import { getCivIcon } from "../../lib/icons";

type Props = {
  draft: Draft;
  /** Undefined for the "All" tab. */
  activeCiv: Civ | undefined;
  onSelect: (civ: Civ | undefined) => void;
  onSyncChange: (syncCivs: boolean) => void;
};

/** Explains which civs are affected by the changes made in a tab. */
function describeSync(draft: Draft, civ: Civ | undefined): string {
  if (!civ) {
    return draft.syncCivs
      ? "In a civ's tab, new steps are added to every civ and changes also apply to the civs based on it"
      : "In a civ's tab, changes only apply to that civ";
  }

  if (!draft.syncCivs) {
    return `Changes here only apply to ${civs[civ]}`;
  }

  const followers = getFollowers(draft.civs, civ).map((other) => civs[other]);

  if (followers.length === 0) {
    return `New steps are added to every civ, changes to the others only apply to ${civs[civ]}`;
  }

  return `New steps are added to every civ, changes also apply to ${followers.join(", ")} unless they have their own`;
}

export function CivTabs({ draft, activeCiv, onSelect, onSyncChange }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div
        role="group"
        aria-label="Show the steps of"
        className="flex flex-wrap gap-x-1 border-b border-white/15"
      >
        {[undefined, ...draft.civs].map((civ) => (
          <button
            key={civ ?? "all"}
            aria-pressed={civ === activeCiv}
            onClick={() => onSelect(civ)}
            className={`-mb-px flex items-center gap-1.5 rounded-t-md border-b-2 px-2.5 py-1.5 text-[13px] font-semibold ${civ === activeCiv ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-transparent text-white/70 hover:bg-white/10 hover:text-white"}`}
          >
            {civ && <img src={getCivIcon(civ)} className="icon size-4" />}
            {civ ? civs[civ] : "All"}
          </button>
        ))}
      </div>
      <Switch
        label="Sync steps across civilizations"
        description={describeSync(draft, activeCiv)}
        checked={draft.syncCivs}
        onChange={onSyncChange}
      />
    </div>
  );
}
