import { civs } from "../data/civs";
import { getMapLabel } from "../data/maps";
import type { BuildOrder, Variant } from "../types";
import { getCivIcon } from "./icons";
import { hasSeveralCivs, hasSeveralMaps } from "./variants";

export type PickOption = {
  value: string;
  label: string;
  icon?: string;
};

export type PickStep = {
  key: keyof Variant;
  label: string;
  options: PickOption[];
};

/** The choices to make after picking a build order, when it has several variants. */
export function getPickSteps(buildOrder: BuildOrder): PickStep[] {
  const { civs: civKeys = [], maps = [] } = buildOrder;
  const steps: PickStep[] = [];

  if (hasSeveralMaps(buildOrder)) {
    steps.push({
      key: "map",
      label: "Map",
      options: maps.map((map) => ({
        value: map,
        label: getMapLabel(map),
      })),
    });
  }

  if (hasSeveralCivs(buildOrder)) {
    steps.push({
      key: "civ",
      label: "Civilization",
      options: civKeys.map((civ) => ({
        value: civ,
        label: civs[civ],
        icon: getCivIcon(civ),
      })),
    });
  }

  return steps;
}
