import { createEmptyDraft, isDraftEmpty } from "./draft";
import type { Draft } from "./types";

const STORAGE_KEY = "build-order-draft";

/** Without a title, it's the draft of the new build order. */
function getStorageKey(editedTitle?: string): string {
  if (editedTitle === undefined) {
    return STORAGE_KEY;
  }

  return `${STORAGE_KEY}:${editedTitle}`;
}

export function loadDraft(editedTitle?: string): Draft | null {
  try {
    const saved = localStorage.getItem(getStorageKey(editedTitle));

    if (!saved) {
      return null;
    }

    const emptyDraft = createEmptyDraft();
    const draft: Partial<Draft> = JSON.parse(saved);

    // Drafts saved by an older version can miss some fields or stages.
    return {
      ...emptyDraft,
      ...draft,
      rows: { ...emptyDraft.rows, ...draft.rows },
    };
  } catch {
    return null;
  }
}

export function clearDraft(editedTitle?: string) {
  localStorage.removeItem(getStorageKey(editedTitle));
}

export function saveDraft(draft: Draft, editedTitle?: string) {
  if (isDraftEmpty(draft)) {
    clearDraft(editedTitle);
    return;
  }

  localStorage.setItem(getStorageKey(editedTitle), JSON.stringify(draft));
}
