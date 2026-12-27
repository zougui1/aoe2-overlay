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
