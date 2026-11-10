import { cx } from "@/lib/cx";

/** Recruta has no logo yet: the name in the display face, weight 600, tracked tight. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cx("font-display text-heading-2 font-semibold tracking-[-0.045em] text-ink", className)}>
      Recruta
    </span>
  );
}
