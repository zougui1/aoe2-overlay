// The keys have to stay in chronological order, stageKeys relies on it.
export const stages = {
  dark: { label: "Dark Age", age: "dark", researching: false },
  researchingFeudal: {
    label: "Going Feudal",
    age: "feudal",
    researching: true,
  },
  feudal: { label: "Feudal Age", age: "feudal", researching: false },
  researchingCastle: {
    label: "Going Castle",
    age: "castle",
    researching: true,
  },
  castle: { label: "Castle Age", age: "castle", researching: false },
  researchingImperial: {
    label: "Going Imperial",
    age: "imperial",
    researching: true,
  },
  imperial: { label: "Imperial Age", age: "imperial", researching: false },
} as const;

export type Stage = keyof typeof stages;

export const stageKeys = Object.keys(stages) as Stage[];
