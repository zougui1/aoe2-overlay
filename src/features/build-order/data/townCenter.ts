import type { TaskIcon } from "../types";
import type { Civ } from "./civs";
import { Stage, stageKeys, stages } from "./stages";

// Every time is in game seconds.

export type Age = (typeof stages)[Stage]["age"];

type ResearchedAge = Exclude<Age, "dark">;

type AgeResearch = {
  age: ResearchedAge;
  icon: TaskIcon;
  /** Stage that starts once the research is clicked. */
  stage: Stage;
};

type TownCenterBonus = {
  startingVils?: number;
  loomTime?: number;
  ageTimes?: Record<ResearchedAge, number>;
  /** Work rate of the town center in each age, 1 being the normal one. */
  workRates?: Record<Age, number>;
};

export const VILLAGER_TIME = 25;
export const LOOM_TIME = 25;
export const STARTING_VILS = 3;

export const ageTimes: Record<ResearchedAge, number> = {
  feudal: 130,
  castle: 160,
  imperial: 190,
};

export const ageResearches: AgeResearch[] = [
  { age: "feudal", icon: "FEUDAL_AGE", stage: "researchingFeudal" },
  { age: "castle", icon: "CASTLE_AGE", stage: "researchingCastle" },
  { age: "imperial", icon: "IMPERIAL_AGE", stage: "researchingImperial" },
];

export const townCenterBonuses: Partial<Record<Civ, TownCenterBonus>> = {
  chinese: { startingVils: 6 },
  goths: { loomTime: 0 },
  malay: { ageTimes: { feudal: 78, castle: 96, imperial: 114 } },
  mayans: { startingVils: 4 },
  persians: {
    workRates: { dark: 1.05, feudal: 1.1, castle: 1.15, imperial: 1.2 },
  },
};

export function getAgeResearch(
  icon: TaskIcon | undefined,
): AgeResearch | undefined {
  return ageResearches.find((research) => research.icon === icon);
}

/** The researches needed to get to a stage. */
export function getRequiredResearches(stage: Stage): AgeResearch[] {
  return ageResearches.filter((research) => {
    return stageKeys.indexOf(research.stage) <= stageKeys.indexOf(stage);
  });
}
