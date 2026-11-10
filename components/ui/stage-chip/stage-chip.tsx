import { cx } from "@/lib/cx";
import { STAGE_LABELS, stageTone, type Stage, type StageTone } from "@/lib/stages";

const tones: Record<StageTone, string> = {
  default: "bg-surface-sunken text-ink-muted inset-ring inset-ring-line",
  active: "bg-blue-soft text-blue-ink",
  won: "bg-mint-soft text-mint-ink",
  lost: "bg-danger-soft text-danger",
};

/** A pipeline stage shown as a dot and a word, never colour alone. */
export function StageChip({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex h-5.5 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-caption font-medium leading-none",
        "before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-['']",
        tones[stageTone(stage)],
        className,
      )}
    >
      {STAGE_LABELS[stage]}
    </span>
  );
}
