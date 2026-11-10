import { cx } from "@/lib/cx";

export type ScoreBand = "strong" | "good" | "weak";

/** Strong 80–100, good 60–79, weak below 60. A failed must-have is weak whatever the number. */
export function scoreBand(score: number, knockoutFailed = false): ScoreBand {
  if (knockoutFailed) return "weak";
  if (score >= 80) return "strong";
  if (score >= 60) return "good";
  return "weak";
}

const bands: Record<ScoreBand, string> = {
  strong: "bg-mint text-on-highlight",
  good: "bg-blue-soft text-blue-ink",
  weak: "bg-surface-sunken text-ink-muted inset-ring inset-ring-line",
};

type MatchScoreProps = {
  /** 0–100. When the recruiter overrides the score, pass their number. */
  score: number;
  knockoutFailed?: boolean;
  className?: string;
};

/** The screening score as a compact pill. */
export function MatchScore({ score, knockoutFailed = false, className }: MatchScoreProps) {
  const value = Math.round(Math.min(100, Math.max(0, score)));
  const band = scoreBand(value, knockoutFailed);
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-0.5 whitespace-nowrap rounded-pill px-2.25 py-0.75 font-display text-eyebrow font-semibold tabular-nums",
        bands[band],
        className,
      )}
    >
      <span className="sr-only">Match score </span>
      {value}
      <small className="text-[10px] font-medium">%</small>
      <span className="sr-only">
        , {band}
        {knockoutFailed ? ", failed a must-have" : ""}
      </span>
    </span>
  );
}
