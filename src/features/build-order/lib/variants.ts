import { civs } from "../data/civs";
import { getMapLabel } from "../data/maps";
import type { BuildOrder, Variant } from "../types";

export function getDefaultVariant(buildOrder: BuildOrder): Variant {
  return {
    civ: buildOrder.civs?.[0],
    map: buildOrder.maps?.[0],
  };
}

export function hasSeveralMaps({ maps = [] }: BuildOrder): boolean {
  return maps.length > 1;
}

export function hasSeveralCivs({ civs = [] }: BuildOrder): boolean {
  return civs.length > 1;
}

/** The title, followed by the map and civ if there was a choice to make. */
export function getVariantTitle(
  buildOrder: BuildOrder,
  { civ, map }: Variant,
): string {
  const parts = [buildOrder.title];

  if (map && map !== "generic" && hasSeveralMaps(buildOrder)) {
    parts.push(getMapLabel(map));
  }

  if (civ && civ !== "generic" && hasSeveralCivs(buildOrder)) {
    parts.push(civs[civ]);
  }

  return parts.join(" · ");
}
