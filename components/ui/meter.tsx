import { cx } from "@/lib/cx";

type MeterProps = { value: number; max: number; label: string; className?: string };

/** A single ratio against a whole. The track is a lighter step of the fill's colour, so it reads end to end. */
export function Meter({ value, max, label, className }: MeterProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${Math.round(pct)}%`}
      className={cx("h-2 overflow-hidden rounded-pill bg-blue-soft", className)}
    >
      {pct > 0 ? <div className="h-full rounded-pill bg-blue" style={{ width: `${pct}%` }} /> : null}
    </div>
  );
}
