// "generic" is used for the maps that don't have their own variant.
export const maps = {
  generic: "Generic",
  arabia: "Arabia",
  arena: "Arena",
  blackForest: "Black Forest",
  coastal: "Coastal",
  fourLakes: "Four Lakes",
  goldRush: "Gold Rush",
  hideout: "Hideout",
  islands: "Islands",
  megaRandom: "MegaRandom",
  michi: "Michi",
  nomad: "Nomad",
} as const;

type StandardMap = keyof typeof maps;

/** Key of a standard map, or the name of a custom one. */
export type GameMap = StandardMap | (string & Record<never, never>);

function isStandardMap(map: string): map is StandardMap {
  return Object.keys(maps).includes(map);
}

export function getMapLabel(map: GameMap): string {
  return isStandardMap(map) ? maps[map] : map;
}
