import { matchesSearch } from "@/shared/lib/matchesSearch";
import { civs } from "../data/civs";
import { getMapLabel } from "../data/maps";
import { Stage, stages } from "../data/stages";
import { getTagNames } from "../data/tags";
import type { BuildOrder } from "../types";

function getSearchableNames(buildOrder: BuildOrder): string[] {
  const { title, tags = [] } = buildOrder;
  const maps = buildOrder.maps?.filter((map) => map !== "generic") ?? [];
  const civKeys = buildOrder.civs?.filter((civ) => civ !== "generic") ?? [];

  return [
    title,
    ...tags.flatMap(getTagNames),
    ...maps.map(getMapLabel),
    ...civKeys.map((civ) => civs[civ]),
  ];
}

export function searchBuildOrders(
  buildOrders: BuildOrder[],
  search: string,
): BuildOrder[] {
  return buildOrders.filter((buildOrder) => {
    return matchesSearch(search, getSearchableNames(buildOrder));
  });
}

/** The ages a build order goes through, without the "Going ..." stages. */
export function getAges(buildOrder: BuildOrder): Stage[] {
  const playedStages = Object.keys(buildOrder.rows) as Stage[];

  return playedStages.filter((stage) => !stages[stage].researching);
}
