import type { BuildOrderRects } from "@main/features/overlay/types";
import { useEffect, useRef } from "react";
import { getRect } from "../lib/getRect";

/**
 * Tells the main process where the build order and its overview button are, the
 * windows of the overview are placed from that.
 */
export function useBuildOrderRects() {
  const contentRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);

  // Runs on every render, the button can move without anything being resized.
  useEffect(() => {
    const content = contentRef.current;
    const steps = stepsRef.current;
    const button = buttonRef.current;

    if (!content || !steps || !button) {
      return;
    }

    const sendRects = () => {
      const rects: BuildOrderRects = {
        content: getRect(content),
        button: getRect(button),
      };

      window.ipcRenderer.send("set-build-order-rects", rects);
    };

    // The observer waits for the next frame, which can take a while to come.
    sendRects();

    const observer = new ResizeObserver(sendRects);

    observer.observe(content);
    observer.observe(steps);
    window.addEventListener("resize", sendRects);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sendRects);
    };
  });

  useEffect(() => {
    return () => window.ipcRenderer.send("set-build-order-rects", null);
  }, []);

  return { contentRef, stepsRef, buttonRef };
}
