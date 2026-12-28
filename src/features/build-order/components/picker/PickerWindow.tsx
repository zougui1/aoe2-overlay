import { dismissTaskActions } from "@main/features/keybindings/keybindings";
import { useEffect, useMemo, useRef, useState } from "react";
import { DragSurface } from "@/features/overlay/components/DragSurface";
import { useOverlays } from "@/features/overlay/hooks/useOverlays";
import { useOverlaysHidden } from "@/features/overlay/hooks/useOverlaysHidden";
import { useRepositioning } from "@/features/overlay/hooks/useRepositioning";
import { useBackgroundTasks } from "../../hooks/useBackgroundTasks";
import {
  getLayoutClasses,
  useBuildOrderLayout,
} from "../../hooks/useBuildOrderLayout";
import { useBuildOrders } from "../../hooks/useBuildOrders";
import { getSteps } from "../../lib/steps";
import { getDefaultVariant, getVariantTitle } from "../../lib/variants";
import type { BuildOrder, Variant } from "../../types";
import type { BuildOrderView } from "../overlay/BuildOrderWindow";
import { BuildOrderPicker } from "./BuildOrderPicker";

/**
 * Shows the picker and holds the state of the build order being played. The steps
 * themselves are displayed by BuildOrderWindow.
 */
export function PickerWindow() {
  const buildOrders = useBuildOrders();
  const [buildOrder, setBuildOrder] = useState<BuildOrder | null>(null);
  const [variant, setVariant] = useState<Variant>({});
  const [pickerOpen, setPickerOpen] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);

  const enabled = useOverlays()?.buildOrders ?? false;
  const hidden = useOverlaysHidden() || !enabled;
  const layout = useBuildOrderLayout();
  const repositioning = useRepositioning();
  const pickerRef = useRef<HTMLDivElement>(null);

  const steps = useMemo(() => {
    return buildOrder ? getSteps(buildOrder, variant) : [];
  }, [buildOrder, variant]);

  const { tasks, taskStarts, dismissTask, resetTasks } = useBackgroundTasks(
    steps,
    stepIndex,
  );

  const showSteps = buildOrder !== null && !pickerOpen;

  useEffect(() => {
    window.ipcRenderer.send("set-click-through", showSteps || hidden);
  }, [showSteps, hidden]);

  useEffect(() => {
    let view: BuildOrderView = null;

    if (showSteps && !hidden) {
      view = {
        title: getVariantTitle(buildOrder, variant),
        steps,
        stepIndex,
        tasks,
        taskStarts,
      };
    }

    window.ipcRenderer.send("set-build-order-view", view);
  }, [
    showSteps,
    hidden,
    buildOrder,
    variant,
    steps,
    stepIndex,
    tasks,
    taskStarts,
  ]);

  // Disables the picker while it can be dragged, then gives it its focus back.
  useEffect(() => {
    const picker = pickerRef.current?.querySelector("section");

    if (!repositioning || !picker) {
      return;
    }

    const { activeElement } = document;
    const focused = picker.contains(activeElement) ? activeElement : null;

    picker.inert = true;

    return () => {
      picker.inert = false;

      if (focused instanceof HTMLElement) {
        focused.focus({ preventScroll: true });
      }
    };
  }, [repositioning, showSteps]);

  const dismissableCount =
    showSteps && !hidden
      ? Math.min(dismissTaskActions.length, tasks.length)
      : 0;

  useEffect(() => {
    window.ipcRenderer.send("set-task-count", dismissableCount);
  }, [dismissableCount]);

  useEffect(() => {
    return window.ipcRenderer.on("dismiss-task", (_event, index: number) => {
      const task = tasks[index];

      if (task) {
        dismissTask(task.id);
      }
    });
  }, [tasks, dismissTask]);

  useEffect(() => {
    if (!showSteps) {
      return;
    }

    const lastIndex = steps.length - 1;

    const unsubscribeNext = window.ipcRenderer.on("next-step", () => {
      setStepIndex((current) => Math.min(lastIndex, current + 1));
    });

    const unsubscribePrevious = window.ipcRenderer.on("previous-step", () => {
      setStepIndex((current) => Math.max(0, current - 1));
    });

    return () => {
      unsubscribeNext();
      unsubscribePrevious();
    };
  }, [showSteps, steps]);

  useEffect(() => {
    return window.ipcRenderer.on("toggle-picker", () => {
      // The picker can't be closed without a build order to go back to.
      setPickerOpen((open) => !open || buildOrder === null);
    });
  }, [buildOrder]);

  // Start over when the current build order gets edited, its steps and tasks may
  // not be the same anymore.
  useEffect(() => {
    return window.ipcRenderer.on(
      "build-order-updated",
      (_event, previousTitle: string, updated: BuildOrder) => {
        if (previousTitle !== buildOrder?.title) {
          return;
        }

        const { civs = [], maps = [] } = updated;
        const defaultVariant = getDefaultVariant(updated);

        setBuildOrder(updated);
        setVariant({
          civ: civs.find((civ) => civ === variant.civ) ?? defaultVariant.civ,
          map: maps.find((map) => map === variant.map) ?? defaultVariant.map,
        });
        setStepIndex(0);
        resetTasks();
      },
    );
  }, [buildOrder, variant, resetTasks]);

  // Go back to the picker when the current build order gets deleted.
  useEffect(() => {
    return window.ipcRenderer.on(
      "build-order-deleted",
      (_event, deletedTitle: string) => {
        if (deletedTitle !== buildOrder?.title) {
          return;
        }

        setBuildOrder(null);
        setVariant({});
        setPickerOpen(true);
        setStepIndex(0);
        resetTasks();
      },
    );
  }, [buildOrder, resetTasks]);

  const selectBuildOrder = (selected: BuildOrder, selectedVariant: Variant) => {
    const isSame =
      selected.title === buildOrder?.title &&
      selectedVariant.civ === variant.civ &&
      selectedVariant.map === variant.map;

    if (!isSame) {
      setStepIndex(0);
      resetTasks();
    }

    setBuildOrder(selected);
    setVariant(selectedVariant);
    setPickerOpen(false);
  };

  return (
    <main
      className={`fixed inset-0 flex p-2 ${getLayoutClasses(layout)} ${hidden ? "invisible" : ""}`}
    >
      {!showSteps && (
        <div ref={pickerRef} className="relative flex max-h-full">
          <BuildOrderPicker
            buildOrders={buildOrders}
            active={buildOrder ? { buildOrder, variant } : undefined}
            onSelect={selectBuildOrder}
            onClose={buildOrder ? () => setPickerOpen(false) : undefined}
          />
          {!hidden && <DragSurface overlay="buildOrders" />}
        </div>
      )}
    </main>
  );
}
