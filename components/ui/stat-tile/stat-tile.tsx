import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "../icon";
import { cx } from "@/lib/cx";

type Delta = {
  /** e.g. "+2" or "−1" */
  value: string;
  /** e.g. "vs last month" */
  period: string;
  /** Whether this change is good news. Colour follows good or bad, not up or down. */
  good: boolean;
};

type StatTileProps = {
  label: string;
  value: ReactNode;
  /** A small unit or qualifier after the value, e.g. "this week". */
  unit?: string;
  delta?: Delta;
  /** One supporting line under the figure. */
  detail?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** A line icon in a tinted circle, as in the reference design. */
  icon?: LucideIcon;
  tone?: "blue" | "mint";
};

const TONES = { blue: "bg-blue-soft text-blue-ink", mint: "bg-mint-soft text-mint-ink" } as const;

/** One figure for the dashboard: label, value, an optional change against a named period. */
export function StatTile({ label, value, unit, delta, detail, children, className, icon, tone = "blue" }: StatTileProps) {
  return (
    <div className={cx("grid min-w-0 content-start gap-2 rounded-md border border-line bg-surface p-4", className)}>
      <div className="flex items-center gap-3">
        {icon ? (
          <span className={cx("inline-flex size-10 shrink-0 items-center justify-center rounded-full", TONES[tone])}>
            <Icon icon={icon} size={20} />
          </span>
        ) : null}
        <p className="text-caption text-ink-subtle">{label}</p>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        {/* Proportional figures: tabular digits look loose at this size. */}
        <p className="font-display text-numeral text-ink">
          {value}
          {unit ? <span className="ml-1 font-text text-small font-normal tracking-normal text-ink-subtle">{unit}</span> : null}
        </p>
        {delta ? (
          <p className="inline-flex items-center gap-1 text-caption font-medium whitespace-nowrap text-ink-subtle">
            <span className={cx("rounded-pill px-1.5 py-0.75 font-semibold", delta.good ? "bg-mint text-on-highlight" : "bg-danger-soft text-danger")}>
              {delta.value}
            </span>
            {delta.period}
          </p>
        ) : null}
      </div>
      {detail ? <p className="text-small text-ink-muted">{detail}</p> : null}
      {children}
    </div>
  );
}

/**
 * At most four tiles: two by two, or four in a row once the surrounding container
 * (not the window) is wide enough for each tile to hold its label on one line.
 */
export function StatGrid({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
      {children}
    </section>
  );
}
