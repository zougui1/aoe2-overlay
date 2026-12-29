import { getShortTagLabel } from "../../data/tags";
import { getStageIcon } from "../../lib/icons";
import type { PickOption } from "../../lib/pickSteps";
import { getAges } from "../../lib/search";
import { getSteps } from "../../lib/steps";
import type { BuildOrder } from "../../types";

export function BuildOrderRowContent({
  buildOrder,
}: {
  buildOrder: BuildOrder;
}) {
  const { title, tags = [] } = buildOrder;

  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-semibold text-content">
          {title}
        </span>
        {tags.length > 0 && (
          <span className="truncate text-[10px] text-accent-soft/80">
            {tags.map(getShortTagLabel).join(" · ")}
          </span>
        )}
      </span>
      <span className="flex shrink-0 -space-x-1">
        {getAges(buildOrder).map((stage) => (
          <img key={stage} src={getStageIcon(stage)} className="icon size-4" />
        ))}
      </span>
      <span className="w-12 shrink-0 text-right text-[11px] text-content/75 tabular-nums">
        {getSteps(buildOrder).length} steps
      </span>
    </>
  );
}

type OptionRowContentProps = {
  option: PickOption;
  /** Leaves room for the icon even if this option doesn't have one. */
  reserveIcon: boolean;
};

export function OptionRowContent({
  option,
  reserveIcon,
}: OptionRowContentProps) {
  return (
    <>
      {option.icon && (
        <img src={option.icon} className="icon size-5 shrink-0" />
      )}
      {!option.icon && reserveIcon && <span className="size-5 shrink-0" />}
      <span className="truncate text-[13px] font-semibold text-content">
        {option.label}
      </span>
    </>
  );
}
