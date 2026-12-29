import type { OverviewLayout } from "@main/features/overlay/types";
import { useEffect, useRef } from "react";
import { useIpcState } from "@/shared/hooks/useIpcState";
import { useOverviewOpen } from "../../hooks/useOverviewOpen";
import { getRect } from "../../lib/getRect";
import type { BuildOrderView } from "../overlay/BuildOrderWindow";
import { BuildOrderOverview } from "./BuildOrderOverview";

export function OverviewWindow() {
  const open = useOverviewOpen();
  const contentRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLSpanElement>(null);
  const view = useIpcState<BuildOrderView>(
    "get-build-order-view",
    "build-order-view-changed",
    null,
  );
  const hasView = view !== null;

  // The window is resized to fit the content.
  useEffect(() => {
    const content = contentRef.current;
    const close = closeRef.current;

    if (!hasView || !content || !close) {
      return;
    }

    const sendLayout = () => {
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

    return () => observer.disconnect();
  }, [hasView]);

  if (!view) {
    return null;
  }

  // Rendered even when it's closed, so its size is known before it opens.
  return (
    <main
      ref={contentRef}
      className={`absolute top-0 left-0 w-max p-1 ${open ? "" : "invisible"}`}
    >
      <BuildOrderOverview
        title={view.title}
        steps={view.steps}
        stepIndex={view.stepIndex}
        closeRef={closeRef}
      />
    </main>
  );
}
