import { state } from "../../state";
import { broadcast } from "../../windows";
import { applyKeybindings } from "../keybindings/shortcuts";
import { areAllOff, saveOverlays } from "../settings/settingsStore";
import { applyInteractivity, setHidden } from "./interactivity";
import { setRepositioning } from "./repositioning";
import type { Overlays } from "./types";

export function applyOverlays() {
  applyKeybindings();
  applyInteractivity();
  broadcast("overlays-changed", state.overlays);
}

export function setOverlays(overlays: Overlays) {
  const previous = state.overlays;
  const turnedOn =
    (overlays.buildOrders && !previous.buildOrders) ||
    (overlays.hotkeys && !previous.hotkeys);

  state.overlays = overlays;

  if (turnedOn) {
    setHidden(false);
  }

  saveOverlays(overlays);
  applyOverlays();

  if (areAllOff(overlays)) {
    setRepositioning(false);
  }
}
