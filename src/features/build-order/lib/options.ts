import type { ComboboxOption } from "@/shared/components/Combobox";
import { Civ, civs } from "../data/civs";
import { getMapLabel, maps } from "../data/maps";
import { getTagLabel, tags } from "../data/tags";
import type { BuildOrder } from "../types";
import { getCivIcon } from "./icons";

export const CUSTOM_MAPS_GROUP = "Custom maps";
const STANDARD_MAPS_GROUP = "Standard maps";

const standardTagOptions: ComboboxOption[] = Object.entries(tags).map(
  ([tag, { label, aliases }]) => ({ value: tag, label, aliases }),
);

const standardMapOptions: ComboboxOption[] = Object.entries(maps).map(
  ([map, label]) => ({ value: map, label, group: STANDARD_MAPS_GROUP }),
);

export const civOptions = (Object.keys(civs) as Civ[]).map(
  (civ): ComboboxOption<Civ> => ({
    value: civ,
    label: civs[civ],
    icon: getCivIcon(civ),
  }),
);

/** Adds the custom values used by other build orders after the standard ones. */
function mergeOptions(
  standardOptions: ComboboxOption[],
  usedOptions: ComboboxOption[],
): ComboboxOption[] {
  const optionsByLabel = new Map<string, ComboboxOption>();

  for (const option of [...standardOptions, ...usedOptions]) {
    const key = option.label.toLowerCase();

    if (!optionsByLabel.has(key)) {
      optionsByLabel.set(key, option);
    }
  }

  return [...optionsByLabel.values()];
}

export function getTagOptions(buildOrders: BuildOrder[]): ComboboxOption[] {
  const usedTags = buildOrders.flatMap((buildOrder) => buildOrder.tags ?? []);
  const usedOptions = usedTags.map((tag) => ({
    value: tag,
    label: getTagLabel(tag),
  }));

  return mergeOptions(standardTagOptions, usedOptions);
}

export function getMapOptions(buildOrders: BuildOrder[]): ComboboxOption[] {
  const usedMaps = buildOrders.flatMap((buildOrder) => buildOrder.maps ?? []);
  const usedOptions = usedMaps.map((map) => ({
    value: map,
    label: getMapLabel(map),
    group: CUSTOM_MAPS_GROUP,
  }));

  return mergeOptions(standardMapOptions, usedOptions);
}
