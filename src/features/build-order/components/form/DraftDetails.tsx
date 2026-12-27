import { Combobox } from "@/shared/components/Combobox";
import { civs } from "../../data/civs";
import { changeCivs, changeMaps } from "../../lib/draft/editing";
import type { Draft } from "../../lib/draft/types";
import {
  civOptions,
  CUSTOM_MAPS_GROUP,
  getMapOptions,
  getTagOptions,
} from "../../lib/options";
import type { BuildOrder } from "../../types";

type Props = {
  draft: Draft;
  /** Their custom tags and maps are suggested. */
  buildOrders: BuildOrder[];
  titleInvalid: boolean;
  duplicateError: string | null;
  onChange: (changes: Partial<Draft>) => void;
};

export function DraftDetails({
  draft,
  buildOrders,
  titleInvalid,
  duplicateError,
  onChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs font-semibold text-white/80">
        Name
        <input
          autoFocus
          value={draft.title}
          onChange={(event) => onChange({ title: event.target.value })}
          aria-invalid={titleInvalid}
          aria-describedby="title-warning"
          placeholder="Fast Castle Boom"
          className="rounded-md bg-black/40 px-2 py-1.5 text-sm font-normal text-white ring-1 ring-white/15 outline-none placeholder:text-white/45 focus:ring-amber-300/50 aria-invalid:ring-red-400"
        />
        <span
          id="title-warning"
          role="status"
          className="font-normal text-red-300 empty:hidden"
        >
          {duplicateError}
        </span>
      </label>

      <Combobox
        label="Tags"
        placeholder="Pick tags or type your own…"
        options={getTagOptions(buildOrders)}
        selected={draft.tags}
        onChange={(tags) => onChange({ tags })}
        onCreate={(text) => text}
      />

      <div className="grid grid-cols-2 gap-3">
        <Combobox
          label="Civilizations"
          placeholder={civs.generic}
          options={civOptions}
          selected={draft.civs}
          onChange={(selected) => onChange(changeCivs(draft, selected))}
        />
        <Combobox
          label="Maps"
          placeholder="Any map, or type your own…"
          options={getMapOptions(buildOrders)}
          selected={draft.maps}
          onChange={(selected) => onChange(changeMaps(draft, selected))}
          onCreate={(text) => text}
          createGroup={CUSTOM_MAPS_GROUP}
        />
      </div>
    </div>
  );
}
