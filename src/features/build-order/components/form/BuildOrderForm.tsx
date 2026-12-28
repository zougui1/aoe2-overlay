import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { useSuspendedKeybindings } from "@/features/keybindings/hooks/useSuspendedKeybindings";
import type { Civ } from "../../data/civs";
import { stageKeys } from "../../data/stages";
import { getCounts } from "../../lib/draft/counts";
import {
  createEmptyDraft,
  getStepCivs,
  isDraftEmpty,
} from "../../lib/draft/draft";
import { getShownSteps } from "../../lib/draft/editing";
import { clearDraft, loadDraft, saveDraft } from "../../lib/draft/storage";
import { toBuildOrder } from "../../lib/draft/toBuildOrder";
import { toDraft } from "../../lib/draft/toDraft";
import type { Draft } from "../../lib/draft/types";
import {
  getDraftError,
  getDuplicateError,
  getTitleError,
  isStepInvalid,
} from "../../lib/draft/validation";
import type { Prefill } from "../../lib/prefill";
import type { BuildOrder } from "../../types";
import { DeleteBuildOrderDialog } from "../settings/DeleteBuildOrderDialog";
import { CivTabs } from "./CivTabs";
import { DraftDetails } from "./DraftDetails";
import { StageSteps } from "./StageSteps";

type Props = {
  buildOrders: BuildOrder[];
  /** Ignored when there's already a draft to continue. */
  prefill?: Prefill;
  /** The build order to edit. A new one is created when it's missing. */
  editing?: BuildOrder;
  /** The draft is kept if it was neither saved nor discarded. */
  onClose: () => void;
};

/** Returns an error message, or null on success. */
async function submit(
  buildOrder: BuildOrder,
  editedTitle?: string,
): Promise<string | null> {
  try {
    if (editedTitle === undefined) {
      return await window.ipcRenderer.invoke("add-build-order", buildOrder);
    }

    return await window.ipcRenderer.invoke(
      "update-build-order",
      editedTitle,
      buildOrder,
    );
  } catch {
    return "Could not save the build order";
  }
}

function getDiscardLabel(editing: boolean, confirming: boolean): string {
  if (editing) {
    return confirming ? "Discard all changes?" : "Discard changes";
  }

  return confirming ? "Discard everything?" : "Discard";
}

export function BuildOrderForm({
  buildOrders,
  prefill,
  editing,
  onClose,
}: Props) {
  const editedTitle = editing?.title;
  const otherBuildOrders = buildOrders.filter((buildOrder) => {
    return buildOrder.title !== editedTitle;
  });

  const [resumedDraft] = useState(() => loadDraft(editedTitle));
  const [initialDraft] = useState<Draft>(() => {
    if (resumedDraft) {
      return resumedDraft;
    }

    return editing ? toDraft(editing) : { ...createEmptyDraft(), ...prefill };
  });
  const [draft, setDraft] = useState(initialDraft);

  const [selectedCiv, setSelectedCiv] = useState<Civ>();
  const [newStepId, setNewStepId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useSuspendedKeybindings(true);

  // An untouched prefill isn't saved, it would replace the next one.
  useEffect(() => {
    if (draft !== initialDraft) {
      saveDraft(draft, editedTitle);
    }
  }, [draft, initialDraft, editedTitle]);

  const hasTabs = draft.civs.length > 1;
  const activeCiv =
    hasTabs && selectedCiv && draft.civs.includes(selectedCiv)
      ? selectedCiv
      : undefined;
  const counts = getCounts(draft, activeCiv);

  // While saving, the build order gets added to the list before the form closes.
  // It would be reported as a duplicate of itself.
  const showErrors = submitted && !saving;
  const duplicateError = saving
    ? null
    : getDuplicateError(draft, otherBuildOrders);
  const titleError = showErrors
    ? getTitleError(draft, otherBuildOrders)
    : duplicateError;
  const draftError = showErrors ? getDraftError(draft, otherBuildOrders) : null;

  const changeDraft = (changes: Partial<Draft>) => {
    setSaveError(null);
    setConfirmingDiscard(false);
    setDraft((current) => ({ ...current, ...changes }));
  };

  const selectCiv = (civ?: Civ) => {
    setSelectedCiv(civ);

    // The cards are mounted again, which would reopen the icon picker.
    setNewStepId(null);
  };

  const showFirstError = () => {
    const hasHiddenError = stageKeys.some((stage) => {
      return draft.rows[stage].some((step) => {
        return (
          activeCiv &&
          isStepInvalid(step) &&
          !getStepCivs(draft, step).includes(activeCiv)
        );
      });
    });

    if (hasHiddenError) {
      selectCiv(undefined);
    }

    // The invalid fields are only marked after the next render.
    requestAnimationFrame(() => {
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  };

  const save = async () => {
    setSubmitted(true);

    if (getDraftError(draft, otherBuildOrders)) {
      showFirstError();
      return;
    }

    setSaving(true);

    const error = await submit(toBuildOrder(draft), editedTitle);

    setSaving(false);

    if (error) {
      setSaveError(error);
      return;
    }

    clearDraft(editedTitle);
    onClose();
  };

  const discard = () => {
    const hasChanges = editing
      ? resumedDraft !== null || draft !== initialDraft
      : !isDraftEmpty(draft);

    if (hasChanges && !confirmingDiscard) {
      setConfirmingDiscard(true);
      return;
    }

    clearDraft(editedTitle);
    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Go back to the list instead of closing the settings.
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    }
  };

  const stepCounts = stageKeys.map((stage) => {
    return getShownSteps(draft, stage, activeCiv).length;
  });

  const getFirstNumber = (stageIndex: number) => {
    return stepCounts
      .slice(0, stageIndex)
      .reduce((total, count) => total + count, 1);
  };

  return (
    <div
      ref={ref}
      // Focusable so that Escape still works after clicking on the background.
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="flex min-h-0 flex-1 flex-col outline-none"
    >
      <div className="flex items-center gap-2 px-3 pt-2 pb-1">
        <button
          onClick={onClose}
          className="rounded px-1.5 py-0.5 text-xs text-white/80 hover:bg-white/10 hover:text-white"
        >
          ← Back
        </button>
        <h3 className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
          {editing ? "Edit build order" : "New build order"}
        </h3>
        {editing && (
          <button
            onClick={() => setConfirmingDelete(true)}
            disabled={saving}
            className="ml-auto rounded px-1.5 py-0.5 text-xs text-red-300 enabled:hover:bg-red-600/30 disabled:opacity-40"
          >
            Delete
          </button>
        )}
      </div>

      <div className="scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pt-1 pb-3">
        <DraftDetails
          draft={draft}
          buildOrders={buildOrders}
          titleInvalid={titleError !== null}
          duplicateError={duplicateError}
          onChange={changeDraft}
        />

        <p className="text-xs text-white/60">
          Pick an icon and how many new villagers to send: the instruction and
          villager counts in grey fill themselves in. Type over them to change
          them.
        </p>

        {hasTabs && (
          <CivTabs
            draft={draft}
            activeCiv={activeCiv}
            onSelect={selectCiv}
            onSyncChange={(syncCivs) => changeDraft({ syncCivs })}
          />
        )}

        {stageKeys.map((stage, stageIndex) => (
          <StageSteps
            key={stage}
            draft={draft}
            stage={stage}
            activeCiv={activeCiv}
            counts={counts}
            firstNumber={getFirstNumber(stageIndex)}
            newStepId={newStepId}
            showErrors={submitted}
            onChange={changeDraft}
            onStepAdded={setNewStepId}
          />
        ))}
      </div>

      <footer className="flex items-center gap-2 border-t border-white/10 px-3 py-2 text-[13px] font-semibold">
        <span
          role="status"
          className="min-w-0 flex-1 text-xs font-normal text-red-300"
        >
          {saveError ?? draftError}
        </span>
        <button
          onClick={discard}
          onBlur={() => setConfirmingDiscard(false)}
          className={`shrink-0 rounded-md px-3 py-1.5 ring-1 ${confirmingDiscard ? "bg-red-600/60 ring-red-400/60 hover:bg-red-600/80" : "text-white/80 ring-white/20 hover:bg-white/10 hover:text-white"}`}
        >
          {getDiscardLabel(editing !== undefined, confirmingDiscard)}
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="shrink-0 rounded-md bg-amber-300/15 px-3 py-1.5 ring-1 ring-amber-300/40 enabled:hover:bg-amber-300/25 disabled:opacity-40"
        >
          {editing ? "Save changes" : "Save build order"}
        </button>
      </footer>

      {editing && confirmingDelete && (
        <DeleteBuildOrderDialog
          title={editing.title}
          onClose={() => setConfirmingDelete(false)}
          onDeleted={onClose}
        />
      )}
    </div>
  );
}
