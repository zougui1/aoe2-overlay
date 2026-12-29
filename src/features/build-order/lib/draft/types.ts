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
}

export interface Draft {
  title: string;
  tags: string[];
  civs: Civ[];
  maps: GameMap[];
  rows: Record<Stage, DraftStep[]>;
}
