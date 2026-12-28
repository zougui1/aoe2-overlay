import type { Civ } from "../../data/civs";
import {
  ageTimes,
  getAgeResearch,
  LOOM_TIME,
  STARTING_VILS,
  townCenterBonuses,
  VILLAGER_TIME,
} from "../../data/townCenter";
import type { TaskIcon } from "../../types";
import type { Counts } from "./counts";

/**
 * Adds what a step makes the town center do: its new villagers, then loom or an
 * age. Assumes that a single town center does everything.
 */
export function getTownCenterWork(
  { vilPop, townCenterTime, age }: Counts,
  newVilPop: number,
  taskIcon: TaskIcon | undefined,
  civ: Civ | undefined,
): Pick<Counts, "townCenterTime" | "age"> {
  const bonus = (civ && townCenterBonuses[civ]) ?? {};
  const startingVils = bonus.startingVils ?? STARTING_VILS;
  const trainedVils = Math.max(0, newVilPop - Math.max(vilPop, startingVils));
  const research = getAgeResearch(taskIcon);

  let work = trainedVils * VILLAGER_TIME;

  if (taskIcon === "LOOM") {
    work += bonus.loomTime ?? LOOM_TIME;
  }

  if (research) {
    work += (bonus.ageTimes ?? ageTimes)[research.age];
  }

  return {
    townCenterTime: townCenterTime + work / (bonus.workRates?.[age] ?? 1),
    age: research?.age ?? age,
  };
}
