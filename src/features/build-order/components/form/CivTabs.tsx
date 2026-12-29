import { Civ, civs } from "../../data/civs";
import type { Draft } from "../../lib/draft/types";
import { getCivIcon } from "../../lib/icons";

type Props = {
  draft: Draft;
  /** Undefined for the "All" tab. */
  activeCiv: Civ | undefined;
  onSelect: (civ: Civ | undefined) => void;
};

export function CivTabs({ draft, activeCiv, onSelect }: Props) {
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
      <p className="text-xs text-white/60">
        {activeCiv
          ? `Changes here only apply to ${civs[activeCiv]}`
          : "Changes here apply to every civilization a step is for"}
      </p>
    </div>
  );
}
