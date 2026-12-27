import { memo, useCallback, useState } from "react";
import type { ListedGroup } from "../lib/hotkeyList";
import { HotkeyGroupSection } from "./HotkeyGroupSection";

type Props = {
  groups: ListedGroup[];
  /** Expands every group, so all the results are visible. */
  searching: boolean;
  selected: Set<number>;
  /** Has to be stable, otherwise every row renders again. */
  onToggle: (id: number) => void;
};

const columns = ["commands", "buildings"] as const;

// There are hundreds of rows, so everything down to them is memoized.
export const HotkeyGroupList = memo(function HotkeyGroupList({
  groups,
  searching,
  selected,
  onToggle,
}: Props) {
  // Titles of the groups that aren't in their initial state anymore.
  const [toggledGroups, setToggledGroups] = useState(new Set<string>());

  const toggleGroup = useCallback((title: string) => {
    setToggledGroups((current) => {
      const next = new Set(current);

      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }

      return next;
    });
  }, []);

  const isExpanded = (group: ListedGroup) => {
    const toggled = toggledGroups.has(group.title);

    return searching || (group.collapsed ? toggled : !toggled);
  };

  return (
    <div className="flex items-start gap-2">
      {columns.map((column) => (
        <div key={column} className="flex min-w-0 flex-1 flex-col gap-2">
          {groups
            .filter((group) => group.column === column)
            .map((group) => (
              <HotkeyGroupSection
                key={group.title}
                group={group}
                expanded={isExpanded(group)}
                locked={searching}
                selected={selected}
                onToggle={onToggle}
                onToggleGroup={toggleGroup}
              />
            ))}
        </div>
      ))}
    </div>
  );
});
