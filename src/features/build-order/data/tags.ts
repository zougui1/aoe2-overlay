// The aliases are only used to search.
export const tags = {
  boom: { label: "Boom", aliases: [] },
  aggressive: { label: "Aggressive", aliases: ["aggro"] },
  rush: { label: "Rush", aliases: [] },
  defensive: { label: "Defensive", aliases: ["def"] },
  fastCastle: { label: "Fast Castle", aliases: ["fc"] },
  water: { label: "Water", aliases: ["naval"] },

  // Units
  militia: { label: "Militia", aliases: ["drush"] },
  maa: {
    label: "Man-at-Arms (MAA)",
    aliases: ["maa", "men-at-arms", "man-at-arms"],
  },
  scout: { label: "Scout", aliases: ["scouts"] },
  archer: { label: "Archer", aliases: ["archers"] },
  skirm: { label: "Skirm", aliases: ["skirms", "skirmisher", "skirmishers"] },
  spear: {
    label: "Spear",
    aliases: ["spears", "spearman", "spearmen", "pikes"],
  },
  tower: { label: "Tower", aliases: ["towers"] },
  knight: { label: "Knight", aliases: ["knights"] },
  crossbow: { label: "Crossbow", aliases: ["crossbows", "xbow", "xbows"] },
  camel: { label: "Camel", aliases: ["camels"] },
  eagle: { label: "Eagle Scout", aliases: ["eagle", "eagles", "eagle scouts"] },
  ca: {
    label: "Cav Archer (CA)",
    aliases: ["ca", "cavalry archer", "cavalry archers", "cav archer"],
  },
  steppeLancer: {
    label: "Steppe Lancer",
    aliases: ["lancer", "lancers", "steppe lancers"],
  },
  elephantArcher: {
    label: "Elephant Archer",
    aliases: ["elephant", "elephants", "elephant archers"],
  },
  monk: { label: "Monk", aliases: ["monks"] },
  siege: {
    label: "Siege",
    aliases: ["rams", "mangonels", "scorpions", "scorpion"],
  },
  uu: {
    label: "Unique Unit (UU)",
    aliases: ["uu", "unique unit", "unique units"],
  },
  fishingShip: {
    label: "Fishing Ship",
    aliases: ["fish", "fishing", "fishing ships"],
  },
} as const satisfies Record<string, { label: string; aliases: string[] }>;

type StandardTag = keyof typeof tags;

/** Key of a standard tag, or the name of a custom one. */
export type Tag = StandardTag | (string & Record<never, never>);

function isStandardTag(tag: string): tag is StandardTag {
  return Object.keys(tags).includes(tag);
}

export function getTagLabel(tag: Tag): string {
  return isStandardTag(tag) ? tags[tag].label : tag;
}

/** Everything a tag can be searched by. */
export function getTagNames(tag: Tag): string[] {
  if (!isStandardTag(tag)) {
    return [tag];
  }

  const { label, aliases } = tags[tag];

  return [tag, label, ...aliases];
}
