import type { Civ } from "../../data/civs";
import type { GameMap } from "../../data/maps";
import type { Stage } from "../../data/stages";
import type { Resource, TaskIcon } from "../../types";

/**
 * A step as it's typed in the form. Numbers left empty are worked out from the
 * previous steps.
 */
export interface DraftStep {
  id: string;
  taskIcon?: TaskIcon;
  vils: string;
  note: string;
  resources: Record<Resource, string>;
  vilPop: string;
  background: boolean;
  duration: string;
  overdueNote: string;
  /** Empty when the step is for every civ. */
  civs: Civ[];
  /** Empty when the step is for every map. */
  maps: GameMap[];
  /** Civ whose tab the step was added from. */
  addedFrom?: Civ;
}

export interface Draft {
  title: string;
  tags: string[];
  civs: Civ[];
  maps: GameMap[];
  /** Whether changing a step for a civ also changes it for the civs based on it. */
  syncCivs: boolean;
  rows: Record<Stage, DraftStep[]>;
}
