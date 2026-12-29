import type { Civ } from "../data/civs";
import { Stage, stages } from "../data/stages";
import type { Resource, TaskIcon } from "../types";

const iconFiles = import.meta.glob<string>("/src/assets/icons/*.webp", {
  eager: true,
  import: "default",
});

const civFiles = import.meta.glob<string>("/src/assets/civs/*.webp", {
  eager: true,
  import: "default",
});

function getIcon(name: string): string {
  return iconFiles[`/src/assets/icons/${name}.webp`];
}

export const taskIcons: Record<TaskIcon, string> = {
  FOOD: getIcon("food"),
  SHEEP: getIcon("sheep"),
  WOOD: getIcon("wood"),
  BOAR: getIcon("boar"),
  HOUSE: getIcon("house"),
  DEER: getIcon("deer"),
  BERRY_BUSH: getIcon("berry_bush"),
  FARM: getIcon("farm"),
  GOLD: getIcon("gold"),
  FEUDAL_AGE: getIcon("feudal_age"),
  STONE: getIcon("stone"),
  TREE: getIcon("tree"),
  BLACKSMITH: getIcon("blacksmith"),
  MARKET: getIcon("market"),
  CASTLE_AGE: getIcon("castle_age"),
  IMPERIAL_AGE: getIcon("imperial_age"),
  DOUBLE_BIT_AXE: getIcon("double-bit_axe"),
  HORSE_COLLAR: getIcon("horse_collar"),
  CASTLE: getIcon("castle"),
  BOW_SAW: getIcon("bow_saw"),
  LOOM: getIcon("loom"),
  HEAVY_PLOW: getIcon("heavy_plow"),
  FORGING: getIcon("forging"),
  INFANTRY_ARMOR: getIcon("infantry_armor"),
  CAVALRY_ARMOR: getIcon("cavalry_armor"),
  FLETCHING: getIcon("fletching"),
  BODKIN_ARROW: getIcon("bodkin_arrow"),
  BARRACKS: getIcon("barracks"),
  ARCHERY_RANGE: getIcon("archery_range"),
  STABLE: getIcon("stable"),
  SIEGE_WORKSHOP: getIcon("siege_workshop"),
  MONASTERY: getIcon("monastery"),
  DOCK: getIcon("dock"),
  PALISADE_WALL: getIcon("palisade_wall"),
  WATCH_TOWER: getIcon("watch_tower"),
  VILLAGER: getIcon("female_villager"),
  MILITIA: getIcon("militia"),
  MAN_AT_ARMS: getIcon("man-at-arms"),
  SPEARMAN: getIcon("spearman"),
  ARCHER: getIcon("archer"),
  SCOUT: getIcon("scout_cavalry"),
  FISHING_SHIP: getIcon("fishing_ship"),
};

export const resourceIcons: Record<Resource, string> = {
  food: getIcon("food"),
  wood: getIcon("wood"),
  gold: getIcon("gold"),
  stone: getIcon("stone"),
};

export function getStageIcon(stage: Stage): string {
  return getIcon(`${stages[stage].age}_age`);
}

export function getCivIcon(civ: Civ): string | undefined {
  const name = civ === "generic" ? "random" : civ;

  return civFiles[`/src/assets/civs/${name}.webp`];
}
