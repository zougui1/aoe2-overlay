import type { OverviewLayout } from "@main/features/overlay/types";
import { useEffect, useRef } from "react";
import { DragSurface } from "@/features/overlay/components/DragSurface";
import { useIpcState } from "@/shared/hooks/useIpcState";
import { useOverviewColumns } from "../../hooks/useOverviewColumns";
import { useOverviewMode } from "../../hooks/useOverviewMode";
import { getRect } from "../../lib/getRect";
import type { BuildOrderView } from "../overlay/BuildOrderWindow";
import { BuildOrderOverview } from "./BuildOrderOverview";

export function OverviewWindow() {
  const mode = useOverviewMode();
  const columns = useOverviewColumns();
  const contentRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLSpanElement>(null);
  const view = useIpcState<BuildOrderView>(
    "get-build-order-view",
    "build-order-view-changed",
    null,
  );
  const hasView = view !== null;

  // The window is resized to fit the content. Also runs when the overview opens or
  // gets pinned, it may not be on the same screen anymore.
  useEffect(() => {
    const content = contentRef.current;
    const close = closeRef.current;

    if (!hasView || !content || !close) {
      return;
    }

    const sendLayout = () => {
      // It can't be scrolled, so shrink it when it's taller than the screen. The
      // offset height isn't affected by the scale.
      const scale = Math.min(
        1,
        window.screen.availHeight / content.offsetHeight,
      );

      content.style.transform = scale < 1 ? `scale(${scale})` : "";

      const { width, height } = content.getBoundingClientRect();
      const layout: OverviewLayout = {
        size: { width, height },
        closeButton: getRect(close),
      };

      window.ipcRenderer.send("set-overview-layout", layout);
    };

    // The observer waits for the next frame, which can take a while to come.
    sendLayout();

    const observer = new ResizeObserver(sendLayout);

    observer.observe(content);
    window.addEventListener("resize", sendLayout);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sendLayout);
    };
  }, [hasView, columns, mode]);

  if (!view) {
    return null;
  }

  // Rendered even when it's closed, so its size is known before it opens.
  return (
    <main
      ref={contentRef}
      className={`absolute top-0 left-0 w-max origin-top-left p-1 ${mode === "closed" ? "invisible" : ""}`}
    >
      <BuildOrderOverview
        title={view.title}
        steps={view.steps}
        stepIndex={view.stepIndex}
        columns={columns}
        closable={mode === "pinned"}
        closeRef={closeRef}
      />
      {mode === "pinned" && <DragSurface overlay="overview" />}
    </main>
  );
}
