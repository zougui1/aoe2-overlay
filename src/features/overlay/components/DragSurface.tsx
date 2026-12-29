import { PointerEvent, useEffect, useRef } from "react";
import type { DraggableKey } from "@main/features/overlay/types";
import { useRepositioning } from "../hooks/useRepositioning";

type Props = {
  overlay: DraggableKey;
};

function getCursor(event: PointerEvent) {
  return { x: event.screenX, y: event.screenY };
}

/** Covers its parent while repositioning, so it can be dragged but not used. */
export function DragSurface({ overlay }: Props) {
  const repositioning = useRepositioning();
  const ref = useRef<HTMLDivElement>(null);

  // The build order windows are bigger than their content, so the main process
  // needs to know which part of them can be dragged.
  useEffect(() => {
    if (!repositioning || overlay !== "buildOrders" || !ref.current) {
      return;
    }

    const observer = new ResizeObserver(([{ target }]) => {
      const { width, height } = target.getBoundingClientRect();

      window.ipcRenderer.send("set-build-order-content", { width, height });
    });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [repositioning, overlay]);

  if (!repositioning) {
    return null;
  }

  // The window itself is moved by the main process, it can go to another screen.
  const startDrag = (event: PointerEvent) => {
    if (event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    window.ipcRenderer.send("start-overlay-drag", overlay, getCursor(event));
  };

  const moveDrag = (event: PointerEvent) => {
    window.ipcRenderer.send("move-overlay-drag", getCursor(event));
  };

  const endDrag = () => {
    window.ipcRenderer.send("end-overlay-drag");
  };

  return (
    <div
      ref={ref}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      // The browser can skip the last move event before the release.
      onPointerUp={moveDrag}
      onLostPointerCapture={endDrag}
      onMouseDown={(event) => {
        // Keeps the picker from focusing its search.
        event.preventDefault();
        event.stopPropagation();
      }}
      className="absolute -inset-2 z-10 cursor-move touch-none p-2"
    >
      <div className="size-full rounded-lg ring-2 ring-amber-300 ring-inset" />
    </div>
  );
}
