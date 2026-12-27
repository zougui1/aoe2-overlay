import { Kbd } from "@/shared/components/Kbd";
import { getKeyLabels } from "../lib/accelerators";

type Props = {
  accelerator: string;
  /** Shows the numpad digits without their "Num" prefix. */
  compact?: boolean;
};

export function AcceleratorKeys({ accelerator, compact = false }: Props) {
  return (
    <span className="inline-flex shrink-0 gap-0.5 whitespace-nowrap">
      {getKeyLabels(accelerator).map((label) => (
        <Kbd key={label}>
          {compact ? label.replace(/^Num (?=\d)/, "") : label}
        </Kbd>
      ))}
    </span>
  );
}
