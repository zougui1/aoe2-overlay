import type { Resource, TaskIcon } from "../types";

type TaskInfo = {
  label: string;
  /** Resource that new villagers gather with this icon. */
  resource?: Resource;
  /** Where the villagers are sent, used to suggest a note. */
  target?: string;
  /** Suggested note when there are no villagers to send. */
  note?: string;
};

export const taskInfos: Record<TaskIcon, TaskInfo> = {
  SHEEP: { label: "Sheep", resource: "food", target: "sheep" },
  BOAR: { label: "Boar", resource: "food", target: "boar" },
  DEER: {
    label: "Deer",
    resource: "food",
    target: "deer",
    note: "Lure deer to your TC",
  },
  BERRY_BUSH: { label: "Berries", resource: "food", target: "berries" },
  FARM: { label: "Farm", resource: "food", target: "farms" },
  WOOD: { label: "Wood", resource: "wood", target: "wood" },
  TREE: {
    label: "Straggler tree",
    resource: "wood",
    target: "straggler trees",
  },
  GOLD: { label: "Gold", resource: "gold", target: "gold" },
  STONE: { label: "Stone", resource: "stone", target: "stone" },
  HOUSE: { label: "House", note: "Build a house" },
  BLACKSMITH: { label: "Blacksmith", note: "Build a blacksmith" },
  MARKET: { label: "Market", note: "Build a market" },
  CASTLE: { label: "Castle", note: "Build a castle" },
  LOOM: { label: "Loom", note: "Research loom" },
  DOUBLE_BIT_AXE: { label: "Double-bit axe", note: "Research double-bit axe" },
  BOW_SAW: { label: "Bow saw", note: "Research bow saw" },
  HORSE_COLLAR: { label: "Horse collar", note: "Research horse collar" },
  HEAVY_PLOW: { label: "Heavy plow", note: "Research heavy plow" },
  FEUDAL_AGE: { label: "Feudal Age", note: "Research Feudal Age" },
  CASTLE_AGE: { label: "Castle Age", note: "Research Castle Age" },
  IMPERIAL_AGE: { label: "Imperial Age", note: "Research Imperial Age" },
};

export const taskIconKeys = Object.keys(taskInfos) as TaskIcon[];
