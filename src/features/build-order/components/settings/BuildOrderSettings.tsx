import { useRef, useState } from "react";
import { getShortTagLabel } from "../../data/tags";
import { useBuildOrders } from "../../hooks/useBuildOrders";
import { useHasDraft } from "../../hooks/useHasDraft";
import { loadDraft } from "../../lib/draft/storage";
import { getStageIcon } from "../../lib/icons";
import type { Prefill } from "../../lib/prefill";
import { getAges, searchBuildOrders } from "../../lib/search";
import { getSteps } from "../../lib/steps";
import type { BuildOrder } from "../../types";
import { BuildOrderForm } from "../form/BuildOrderForm";
import { BuildOrderMenu } from "./BuildOrderMenu";
import { DeleteBuildOrderDialog } from "./DeleteBuildOrderDialog";

type Props = {
  /** Opens the form right away when set. */
  prefill?: Prefill;
};

type FormState = {
  prefill?: Prefill;
  editing?: BuildOrder;
};

export function BuildOrderSettings({ prefill }: Props) {
  const buildOrders = useBuildOrders();
  const [form, setForm] = useState<FormState | null>(
    prefill ? { prefill } : null,
  );
  const [deletingTitle, setDeletingTitle] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const hasDraft = useHasDraft();
  const [search, setSearch] = useState("");
  const filtered = searchBuildOrders(buildOrders, search);

  if (form) {
    return (
      <BuildOrderForm
        buildOrders={buildOrders}
        prefill={form.prefill}
        editing={form.editing}
        onClose={() => setForm(null)}
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-2 p-3 pb-2">
        <input
          ref={searchRef}
          autoFocus
          type="search"
          aria-label="Search build orders"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            // The first Escape clears the search, the next one closes the settings.
            if (event.key === "Escape" && search) {
              event.stopPropagation();
              setSearch("");
            }
          }}
          placeholder="Search by name, tag, civ, map…"
          className="min-w-0 flex-1 rounded-md bg-black/40 px-3 py-2 text-sm text-white ring-1 ring-white/15 outline-none placeholder:text-white/50 focus:ring-amber-300/50"
        />
        <button
          onClick={() => setForm({})}
          className="shrink-0 rounded-md bg-amber-300/15 px-3 text-[13px] font-semibold ring-1 ring-amber-300/40 hover:bg-amber-300/25"
        >
          {hasDraft ? "Continue draft" : "+ New build order"}
        </button>
      </div>

      <ul className="scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
        {filtered.length === 0 && (
          <li className="px-2 py-1.5 text-[13px] text-white/60">
            {search
              ? `No build order matches "${search}"`
              : "No build orders yet"}
          </li>
        )}
        {filtered.map((buildOrder) => (
          <BuildOrderItem
            key={buildOrder.title}
            buildOrder={buildOrder}
            onEdit={() => setForm({ editing: buildOrder })}
            onDelete={() => setDeletingTitle(buildOrder.title)}
          />
        ))}
      </ul>

      {deletingTitle !== null && (
        <DeleteBuildOrderDialog
          title={deletingTitle}
          onClose={() => setDeletingTitle(null)}
          onDeleted={() => {
            setDeletingTitle(null);
            searchRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

type BuildOrderItemProps = {
  buildOrder: BuildOrder;
  onEdit: () => void;
  onDelete: () => void;
};

function BuildOrderItem({ buildOrder, onEdit, onDelete }: BuildOrderItemProps) {
  const { title, tags = [] } = buildOrder;

  return (
    <li className="flex items-center gap-1 rounded-md pr-1 transition hover:bg-amber-300/15">
      <button
        onClick={onEdit}
        title="Edit"
        className="flex min-w-0 flex-1 items-center gap-4 rounded-md px-2 py-2 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold">{title}</span>
          {tags.length > 0 && (
            <span className="truncate text-xs text-amber-200/80">
              {tags.map(getShortTagLabel).join(" · ")}
            </span>
          )}
        </span>
        {loadDraft(title) && (
          <span className="shrink-0 text-xs text-amber-300">
            Unsaved changes
          </span>
        )}
        <span className="flex shrink-0 -space-x-1">
          {getAges(buildOrder).map((stage) => (
            <img
              key={stage}
              src={getStageIcon(stage)}
              className="icon size-6"
            />
          ))}
        </span>
        <span className="w-16 shrink-0 text-right text-[13px] text-white/75 tabular-nums">
          {getSteps(buildOrder).length} steps
        </span>
      </button>
      <BuildOrderMenu title={title} onDelete={onDelete} />
    </li>
  );
}
