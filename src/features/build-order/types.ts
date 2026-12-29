import type { Civ } from "./data/civs";
import type { GameMap } from "./data/maps";
import type { Stage } from "./data/stages";
import type { Tag } from "./data/tags";

export type TaskIcon =
  | "FOOD"
  | "SHEEP"
  | "WOOD"
  | "BOAR"
  | "HOUSE"
  | "DEER"
  | "BERRY_BUSH"
  | "FARM"
  | "GOLD"
  | "FEUDAL_AGE"
  | "STONE"
  | "TREE"
  | "BLACKSMITH"
  | "MARKET"
  | "CASTLE_AGE"
  | "IMPERIAL_AGE"
  | "DOUBLE_BIT_AXE"
  | "HORSE_COLLAR"
  | "CASTLE"
  | "BOW_SAW"
  | "LOOM"
  | "HEAVY_PLOW"
  | "FLETCHING"
  | "BODKIN_ARROW"
  | "BARRACKS"
  | "ARCHERY_RANGE"
  | "STABLE"
  | "SIEGE_WORKSHOP"
  | "MONASTERY"
  | "DOCK"
  | "PALISADE_WALL"
  | "WATCH_TOWER"
  | "VILLAGER"
  | "MILITIA"
  | "MAN_AT_ARMS"
  | "SPEARMAN"
  | "ARCHER"
  | "SCOUT"
  | "FISHING_SHIP";

export const resources = ["food", "wood", "gold", "stone"] as const;

export type Resource = (typeof resources)[number];

// BuildOrder and TableRow have the same shape as in the PDF generator
// (projects/aoe2/src), so build orders can be copied from one to the other.

export interface TableRow {
  /** New villagers, or units if the icon is one. Can be "-" in build orders written by hand. */
  vils?: number | string;
  taskIcon?: TaskIcon;
  note: string;
  /** Total villagers on each resource, and fishing ships for food. */
  resources?: Partial<Record<Resource, number | string>>;
  /** Total villagers. */
  vilPop?: number | string;
  /** Background rows go in the task list and don't block the next steps. */
  background?: boolean;
  /** In game seconds. A background task is overdue after that. */
  duration?: number;
  /** Replaces the note once the task is overdue. */
  overdueNote?: string;
  /** Restricts the row to some variants, e.g. { civ: ["goths"] }. */
  when?: {
    civ?: Civ[];
    map?: GameMap[];
  };
}

export interface BuildOrder {
  title: string;
  tags?: Tag[];
  civs?: Civ[];
  maps?: GameMap[];
  /** Only used by the form, see Draft. */
  syncCivs?: boolean;
  rows: Partial<Record<Stage, TableRow[]>>;
}

/** The civ and map a build order is played with. */
export interface Variant {
  civ?: Civ;
  map?: GameMap;
}

export interface Task extends TableRow {
  id: number;
}

export interface Step extends TableRow {
  stage: Stage;
  /** Background tasks that start on this step. */
  tasks: Task[];
  /** Villagers on each resource, carried over from the previous steps. */
  totals: Record<Resource, number>;
  /** Resources whose total is different from the previous step. */
  changed: Resource[];
}
