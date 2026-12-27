import type { ComboboxOption } from "@/shared/components/Combobox";
import type { BuildOrder } from "../types";
import type { Draft } from "./draft/types";
import { civOptions, getMapOptions, getTagOptions } from "./options";

/** What a new build order starts with. */
export type Prefill = Pick<Draft, "title" | "tags" | "civs" | "maps">;

export type NewBuildOrderRequest = {
  id: number;
  prefill: Prefill;
};

function collapseSpaces(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** Ignores the case and the plural, so "goth" matches "Goths". */
function normalize(name: string): string {
  return collapseSpaces(name).toLowerCase().replace(/s$/, "");
}

function matchesOption(criterion: string, option: ComboboxOption): boolean {
  const names = [option.label, ...(option.aliases ?? [])];

  return names.some((name) => normalize(name) === normalize(criterion));
}

function findOptions<Value extends string>(
  options: ComboboxOption<Value>[],
  criteria: string[],
): ComboboxOption<Value>[] {
  return options.filter((option) => {
    return criteria.some((criterion) => matchesOption(criterion, option));
  });
}

/**
 * Turns a search into the start of a build order: known tags, civs and maps are
 * filled in as such and the rest becomes the title.
 */
export function getPrefill(search: string, buildOrders: BuildOrder[]): Prefill {
  const criteria = search.split(",").filter((criterion) => criterion.trim());

  const tags = findOptions(getTagOptions(buildOrders), criteria);
  const civs = findOptions(civOptions, criteria);
  const maps = findOptions(getMapOptions(buildOrders), criteria);

  const knownOptions = [...tags, ...civs, ...maps];
  const unknownCriteria = criteria.filter((criterion) => {
    return !knownOptions.some((option) => matchesOption(criterion, option));
  });

  return {
    title: unknownCriteria.map(collapseSpaces).join(" "),
    tags: tags.map((option) => option.value),
    civs: civs.map((option) => option.value),
    maps: maps.map((option) => option.value),
  };
}
