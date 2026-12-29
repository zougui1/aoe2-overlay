import type { Size } from "electron";
import { state } from "../../state";
import { broadcast } from "../../windows";
import { setOverviewHovered } from "../build-order/overview";
import { applyPickerLevel } from "../build-order/pickerWindow";
import { applyKeybindings } from "../keybindings/shortcuts";
import { endDrag } from "./drag";
import { applyInteractivity, setHidden } from "./interactivity";
import { applyShape } from "./placement";
import { applySettingsCover } from "./settingsCover";

export function setRepositioning(repositioning: boolean) {
  if (repositioning === state.repositioning) {
    return;
  }

  endDrag();
  setOverviewHovered(false);
  state.repositioning = repositioning;
  state.buildOrderContent = null;

  if (repositioning && state.hidden) {
    setHidden(false);
  }

  applyKeybindings();
  applyInteractivity();
  applyShape();
  applySettingsCover();
  applyPickerLevel();
  broadcast("repositioning-changed", repositioning);
}

export function setBuildOrderContent(content: Size) {
  if (!state.repositioning) {
    return;
  }

  state.buildOrderContent = content;

  if (state.drag?.overlay !== "buildOrders") {
    applyShape();
  }
}
