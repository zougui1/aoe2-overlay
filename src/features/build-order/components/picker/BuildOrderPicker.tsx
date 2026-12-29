import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { SettingsButton } from "@/features/overlay/components/SettingsButton";
import { matchesSearch } from "@/shared/lib/matchesSearch";
import { useHasDraft } from "../../hooks/useHasDraft";
import { getPickSteps } from "../../lib/pickSteps";
import { getPrefill } from "../../lib/prefill";
import { searchBuildOrders } from "../../lib/search";
import { getDefaultVariant } from "../../lib/variants";
import type { BuildOrder, Variant } from "../../types";
import { PickerFooter } from "./PickerFooter";
import { PickerRow } from "./PickerRow";
import { BuildOrderRowContent, OptionRowContent } from "./PickerRowContent";

type Props = {
  buildOrders: BuildOrder[];
  active?: { buildOrder: BuildOrder; variant: Variant };
  onSelect: (buildOrder: BuildOrder, variant: Variant) => void;
  onClose?: () => void;
};

type Picking = {
  buildOrder: BuildOrder;
  variant: Variant;
  stepIndex: number;
};

export function BuildOrderPicker({
  buildOrders,
  active,
  onSelect,
  onClose,
}: Props) {
  const hasDraft = useHasDraft();
  const [search, setSearch] = useState("");
  // The build order whose map and civ are being picked.
  const [pickingState, setPicking] = useState<Picking | null>(null);
  // Row picked with the arrow keys or the mouse, defaults to the active one.
  const [highlight, setHighlight] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // It may have been deleted in the settings in the meantime.
  const pickingExists = buildOrders.some((buildOrder) => {
    return buildOrder.title === pickingState?.buildOrder.title;
  });
  const picking = pickingExists ? pickingState : null;

  const pickStep =
    picking && getPickSteps(picking.buildOrder)[picking.stepIndex];
  const options =
    pickStep?.options.filter(({ label }) => matchesSearch(search, [label])) ??
    [];
  const filteredBuildOrders = searchBuildOrders(buildOrders, search);

  const isActiveBuildOrder = (buildOrder: BuildOrder) => {
    return buildOrder.title === active?.buildOrder.title;
  };

  const isActiveOption = (value: string) => {
    if (!pickStep || !isActiveBuildOrder(picking.buildOrder)) {
      return false;
    }

    return active?.variant[pickStep.key] === value;
  };

  const rowCount = pickStep ? options.length : filteredBuildOrders.length;
  const activeIndex = pickStep
    ? options.findIndex(({ value }) => isActiveOption(value))
    : filteredBuildOrders.findIndex(isActiveBuildOrder);
  const highlighted = Math.min(
    highlight ?? Math.max(0, activeIndex),
    rowCount - 1,
  );

  useEffect(() => {
    listRef.current?.children[highlighted]?.scrollIntoView({
      block: "nearest",
    });
  }, [highlighted, picking]);

  // The keyboard navigation is handled by the search, so clicking anywhere gives
  // it the focus back. This includes the transparent part of the window.
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Element;
      const isInList = listRef.current?.contains(target);
      const isHeaderButton = target.closest("button") && !isInList;

      if (target === inputRef.current || isHeaderButton) {
        return;
      }

      event.preventDefault();
      inputRef.current?.focus();
    };

    document.addEventListener("mousedown", handleMouseDown);

    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  const changeSearch = (value: string) => {
    setSearch(value);
    setHighlight(null);
  };

  const goToStep = (
    buildOrder: BuildOrder,
    variant: Variant,
    stepIndex: number,
  ) => {
    changeSearch("");

    if (stepIndex < getPickSteps(buildOrder).length) {
      setPicking({ buildOrder, variant, stepIndex });
    } else {
      setPicking(null);
      onSelect(buildOrder, variant);
    }
  };

  const selectBuildOrder = (buildOrder: BuildOrder) => {
    goToStep(buildOrder, getDefaultVariant(buildOrder), 0);
  };

  const selectOption = (value: string) => {
    if (!picking || !pickStep) {
      return;
    }

    const variant = { ...picking.variant, [pickStep.key]: value };

    goToStep(picking.buildOrder, variant, picking.stepIndex + 1);
  };

  const selectHighlighted = () => {
    if (rowCount === 0) {
      return;
    }

    if (pickStep) {
      selectOption(options[highlighted].value);
    } else {
      selectBuildOrder(filteredBuildOrders[highlighted]);
    }
  };

  const goBack = () => {
    changeSearch("");

    if (!picking) {
      onClose?.();
    } else if (picking.stepIndex > 0) {
      setPicking({ ...picking, stepIndex: picking.stepIndex - 1 });
    } else {
      setPicking(null);
    }
  };

  const createBuildOrder = () => {
    window.ipcRenderer.send(
      "create-build-order",
      getPrefill(search, buildOrders),
    );
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();

        if (rowCount > 0) {
          const offset = event.key === "ArrowDown" ? 1 : -1;

          setHighlight((highlighted + offset + rowCount) % rowCount);
        }

        break;
      }

      case "Enter":
        selectHighlighted();
        break;

      case "Escape":
        if (search) {
          changeSearch("");
        } else if (picking || onClose) {
          goBack();
        }

        break;

      case "Backspace":
        if (!search && picking) {
          goBack();
        }

        break;
    }
  };

  const getEmptyMessage = () => {
    if (pickStep) {
      return `No ${pickStep.label.toLowerCase()} matches "${search}"`;
    }

    if (buildOrders.length === 0) {
      return "No build orders yet";
    }

    return `No build order matches "${search}"`;
  };

  return (
    <section className="text-outline flex w-80 flex-col rounded-lg panel-background p-1.5 ring-1 ring-content/10">
      <header className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-1">
        <h1 className="flex min-w-0 items-baseline gap-1.5 text-[11px] font-bold tracking-wider text-accent uppercase">
          <span className="shrink-0">
            {pickStep ? pickStep.label : "Build orders"}
          </span>
          {picking && (
            <span className="truncate font-normal tracking-normal text-content/75 normal-case">
              · {picking.buildOrder.title}
            </span>
          )}
        </h1>
        <div className="flex shrink-0 items-center gap-1">
          {(picking || onClose) && (
            <button
              onClick={goBack}
              className="rounded px-1.5 text-[11px] text-content/80 hover:bg-content/10 hover:text-content"
            >
              Back
            </button>
          )}
          <SettingsButton overlay="buildOrders" />
        </div>
      </header>

      <input
        ref={inputRef}
        autoFocus
        type="search"
        value={search}
        onChange={(event) => changeSearch(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          pickStep
            ? `Search ${pickStep.label.toLowerCase()}…`
            : "Search by name, tag, civ, map…"
        }
        className="mb-1 w-full rounded-md bg-surface/40 px-2 py-1 text-[13px] text-content ring-1 ring-content/15 outline-none placeholder:text-content/50 focus:ring-accent/50"
      />

      <ul
        ref={listRef}
        className="scrollbar flex max-h-96 min-h-0 flex-col gap-0.5 overflow-y-auto pr-0.5"
      >
        {rowCount === 0 && (
          <li className="flex flex-col items-center gap-2 px-1.5 py-3 text-center text-[12px] text-content/80">
            <span className="max-w-full break-words">{getEmptyMessage()}</span>
            {!pickStep && (
              <button
                onClick={createBuildOrder}
                className="rounded-md bg-accent/15 px-2 py-1 font-semibold text-content ring-1 ring-accent/40 hover:bg-accent/25"
              >
                {hasDraft ? "Continue draft" : "+ New build order"}
              </button>
            )}
          </li>
        )}

        {pickStep
          ? options.map((option, index) => (
              <PickerRow
                key={option.value}
                active={isActiveOption(option.value)}
                highlighted={index === highlighted}
                onSelect={() => selectOption(option.value)}
                onHighlight={() => setHighlight(index)}
              >
                <OptionRowContent
                  option={option}
                  reserveIcon={pickStep.options.some(({ icon }) => icon)}
                />
              </PickerRow>
            ))
          : filteredBuildOrders.map((buildOrder, index) => (
              <PickerRow
                key={buildOrder.title}
                active={index === activeIndex}
                highlighted={index === highlighted}
                onSelect={() => selectBuildOrder(buildOrder)}
                onHighlight={() => setHighlight(index)}
              >
                <BuildOrderRowContent buildOrder={buildOrder} />
              </PickerRow>
            ))}
      </ul>

      <PickerFooter />
    </section>
  );
}
