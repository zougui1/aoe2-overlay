import type { Resource, TaskIcon } from "../types";

// In the order they're shown in the icon picker.
export const taskGroups = {
  resources: "Resources",
  buildings: "Buildings",
  upgrades: "Upgrades",
  ages: "Ages",
  units: "Units",
} as const;

export type TaskGroup = keyof typeof taskGroups;

type TaskInfo = {
  label: string;
  group: TaskGroup;
  /** Resource that new villagers, or units, gather with this icon. */
  resource?: Resource;
  /** Where the villagers are sent, used to suggest a note. */
  target?: string;
  /** Suggested note when there are no villagers to send. */
  note?: string;
  /** What is made, for the units. */
  unit?: { one: string; many: string };
};

export const taskInfos: Record<TaskIcon, TaskInfo> = {
  FOOD: { label: "Food", group: "resources", resource: "food", target: "food" },
  SHEEP: {
    label: "Sheep",
    group: "resources",
    resource: "food",
    target: "sheep",
  },
  BOAR: { label: "Boar", group: "resources", resource: "food", target: "boar" },
  DEER: {
    label: "Deer",
    group: "resources",
    resource: "food",
    target: "deer",
    note: "Lure deer to your TC",
  },
  BERRY_BUSH: {
    label: "Berries",
    group: "resources",
    resource: "food",
    target: "berries",
  },
  FARM: {
    label: "Farm",
    group: "resources",
    resource: "food",
    target: "farms",
  },
  WOOD: { label: "Wood", group: "resources", resource: "wood", target: "wood" },
  TREE: {
    label: "Straggler tree",
    group: "resources",
    resource: "wood",
    target: "straggler trees",
  },
  GOLD: { label: "Gold", group: "resources", resource: "gold", target: "gold" },
  STONE: {
    label: "Stone",
    group: "resources",
    resource: "stone",
    target: "stone",
  },

  HOUSE: { label: "House", group: "buildings", note: "Build a house" },
  BARRACKS: { label: "Barracks", group: "buildings", note: "Build a barracks" },
  ARCHERY_RANGE: {
    label: "Archery range",
    group: "buildings",
    note: "Build an archery range",
  },
  STABLE: { label: "Stable", group: "buildings", note: "Build a stable" },
  SIEGE_WORKSHOP: {
    label: "Siege workshop",
    group: "buildings",
    note: "Build a siege workshop",
  },
  BLACKSMITH: {
    label: "Blacksmith",
    group: "buildings",
    note: "Build a blacksmith",
  },
  MARKET: { label: "Market", group: "buildings", note: "Build a market" },
  MONASTERY: {
    label: "Monastery",
    group: "buildings",
    note: "Build a monastery",
  },
  DOCK: { label: "Dock", group: "buildings", note: "Build a dock" },
  PALISADE_WALL: {
    label: "Palisade wall",
    group: "buildings",
    note: "Build palisade walls",
  },
  WATCH_TOWER: {
    label: "Watch tower",
    group: "buildings",
    note: "Build a watch tower",
  },
  CASTLE: { label: "Castle", group: "buildings", note: "Build a castle" },

  LOOM: { label: "Loom", group: "upgrades", note: "Research loom" },
  DOUBLE_BIT_AXE: {
    label: "Double-bit axe",
    group: "upgrades",
    note: "Research double-bit axe",
  },
  BOW_SAW: { label: "Bow saw", group: "upgrades", note: "Research bow saw" },
  HORSE_COLLAR: {
    label: "Horse collar",
    group: "upgrades",
    note: "Research horse collar",
  },
  HEAVY_PLOW: {
    label: "Heavy plow",
    group: "upgrades",
    note: "Research heavy plow",
  },
  FORGING: {
    label: "Forging",
    group: "upgrades",
    note: "Research forging",
  },
  INFANTRY_ARMOR: {
    label: "Infantry armor",
    group: "upgrades",
    note: "Research infantry armor",
  },
  CAVALRY_ARMOR: {
    label: "Cavalry armor",
    group: "upgrades",
    note: "Research cavalry armor",
  },
  FLETCHING: {
    label: "Fletching",
    group: "upgrades",
    note: "Research fletching",
  },
  BODKIN_ARROW: {
    label: "Bodkin arrow",
    group: "upgrades",
    note: "Research bodkin arrow",
  },

  FEUDAL_AGE: {
    label: "Feudal Age",
    group: "ages",
    note: "Research Feudal Age",
  },
  CASTLE_AGE: {
    label: "Castle Age",
    group: "ages",
    note: "Research Castle Age",
  },
  IMPERIAL_AGE: {
    label: "Imperial Age",
    group: "ages",
    note: "Research Imperial Age",
  },

  VILLAGER: {
    label: "Villager",
    group: "units",
    note: "Make villagers",
    unit: { one: "villager", many: "villagers" },
  },
  MILITIA: {
    label: "Militia",
    group: "units",
    note: "Make militia",
    unit: { one: "militia", many: "militia" },
  },
  MAN_AT_ARMS: {
    label: "MAA",
    group: "units",
    note: "Make MAA",
    unit: { one: "MAA", many: "MAA" },
  },
  SPEARMAN: {
    label: "Spear",
    group: "units",
    note: "Make spears",
    unit: { one: "spear", many: "spears" },
  },
  ARCHER: {
    label: "Archer",
    group: "units",
    note: "Make archers",
    unit: { one: "archer", many: "archers" },
  },
  SCOUT: {
    label: "Scout",
    group: "units",
    note: "Make scouts",
    unit: { one: "scout", many: "scouts" },
  },
  FISHING_SHIP: {
    label: "Fishing ship",
    group: "units",
    resource: "food",
    note: "Make fishing ships",
    unit: { one: "fishing ship", many: "fishing ships" },
  },
};

const taskIconKeys = Object.keys(taskInfos) as TaskIcon[];

export function getGroupIcons(group: TaskGroup): TaskIcon[] {
  return taskIconKeys.filter((icon) => taskInfos[icon].group === group);
}

/** Whether the number typed for a step is a number of villagers. */
export function countsVillagers(icon: TaskIcon | undefined): boolean {
  return !icon || icon === "VILLAGER" || !taskInfos[icon].unit;
}
