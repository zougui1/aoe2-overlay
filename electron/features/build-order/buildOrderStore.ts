import { app } from "electron";
import fs from "node:fs";
import path from "node:path";
import type { BuildOrder } from "@/features/build-order/types";

// Kept out of settings.json, which gets reset when it's corrupted.
function getStorePath(): string {
  return path.join(app.getPath("userData"), "build-orders.json");
}

function readStore(): unknown[] {
  let content: string;

  try {
    content = fs.readFileSync(getStorePath(), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }

  const saved: unknown = JSON.parse(content);

  if (!Array.isArray(saved)) {
    throw new Error("Not a list of build orders");
  }

  return saved;
}

function writeStore(buildOrders: unknown[]) {
  const storePath = getStorePath();
  const temporaryPath = `${storePath}.tmp`;

  fs.mkdirSync(path.dirname(storePath), { recursive: true });

  // Write then rename, so a crash can't leave a truncated file behind.
  fs.writeFileSync(temporaryPath, JSON.stringify(buildOrders, null, 2));
  fs.renameSync(temporaryPath, storePath);
}

// The file may have been edited by hand.
function isBuildOrder(value: unknown): value is BuildOrder {
  const buildOrder = value as Partial<BuildOrder> | null;

  return (
    typeof buildOrder?.title === "string" &&
    typeof buildOrder.rows === "object" &&
    buildOrder.rows !== null
  );
}

export function loadBuildOrders(): BuildOrder[] {
  try {
    return readStore().filter(isBuildOrder);
  } catch (error) {
    console.error("Could not read the build orders", error);
    return [];
  }
}

/** Returns an error message, or null on success. */
function changeStore(
  getChanged: (saved: unknown[]) => unknown[],
): string | null {
  try {
    // Throws if the file is unreadable, in which case it must not be overwritten.
    const saved = readStore();

    writeStore(getChanged(saved));

    return null;
  } catch (error) {
    console.error("Could not save the build order", error);
    return `Could not save to ${getStorePath()}`;
  }
}

export function addBuildOrder(buildOrder: BuildOrder): string | null {
  return changeStore((saved) => [...saved, buildOrder]);
}

export function updateBuildOrder(
  title: string,
  buildOrder: BuildOrder,
): string | null {
  return changeStore((saved) => {
    const index = saved.findIndex((other) => {
      return isBuildOrder(other) && other.title === title;
    });

    if (index === -1) {
      return [...saved, buildOrder];
    }

    return saved.with(index, buildOrder);
  });
}

export function deleteBuildOrder(title: string): string | null {
  return changeStore((saved) => {
    const index = saved.findIndex((other) => {
      return isBuildOrder(other) && other.title === title;
    });

    return index === -1 ? saved : saved.toSpliced(index, 1);
  });
}
