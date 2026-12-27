import type { GameHotkey } from "@main/features/game-hotkeys/types";
import { getHotkeyName, HotkeyGroup, hotkeyGroups } from "../data/hotkeyGroups";
import { getBindingLabels } from "./keyLabels";

/** A group that only contains the hotkeys found in the user's file. */
export type ListedGroup = {
  title: string;
  column: HotkeyGroup["column"];
  collapsed: boolean;
  hotkeys: GameHotkey[];
};

export function groupHotkeys(hotkeys: GameHotkey[]): ListedGroup[] {
  const remaining = new Map(hotkeys.map((hotkey) => [hotkey.id, hotkey]));

  const groups: ListedGroup[] = hotkeyGroups.map((group) => {
    const listed: GameHotkey[] = [];

    for (const [id] of group.hotkeys) {
      const hotkey = remaining.get(id);

      if (hotkey) {
        listed.push(hotkey);
        remaining.delete(id);
      }
    }

    return {
      title: group.title,
      column: group.column,
      collapsed: group.collapsed ?? false,
      hotkeys: listed,
    };
  });

  // Hotkeys added by a game update that aren't in any group yet.
  groups.push({
    title: "Other",
    column: "buildings",
    collapsed: false,
    hotkeys: [...remaining.values()],
  });

  return groups.filter((group) => group.hotkeys.length > 0);
}

function matchesKeys({ bindings }: GameHotkey, query: string): boolean {
  const keys = query.split("+").map((key) => key.trim());

  return bindings.some((binding) => {
    const labels = getBindingLabels(binding).map((label) => {
      return label.toLowerCase();
    });

    // The whole query is also checked for labels like "Num +".
    return labels.includes(query) || keys.every((key) => labels.includes(key));
  });
}

/** Searches by name, by group or by keys, e.g. "ctrl+shift+b". */
export function searchHotkeys(
  groups: ListedGroup[],
  search: string,
): ListedGroup[] {
  const query = search.trim().toLowerCase();

  if (!query) {
    return groups;
  }

  // A single character is in almost every name, so only look for it in the keys.
  const searchesNames = query.length > 1;

  const matchesHotkey = (hotkey: GameHotkey) => {
    if (matchesKeys(hotkey, query)) {
      return true;
    }

    const name = getHotkeyName(hotkey.id).toLowerCase();

    return searchesNames && name.includes(query);
  };

  return groups
    .map((group) => {
      if (searchesNames && group.title.toLowerCase().includes(query)) {
        return group;
      }

      return { ...group, hotkeys: group.hotkeys.filter(matchesHotkey) };
    })
    .filter((group) => group.hotkeys.length > 0);
}
