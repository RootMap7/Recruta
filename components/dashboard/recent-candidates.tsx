import Link from "next/link";
import { Avatar } from "@/components/ui/avatar/avatar";
import { MatchScore } from "@/components/ui/match-score/match-score";
import { StageChip } from "@/components/ui/stage-chip/stage-chip";
import type { Dashboard } from "@/lib/db/queries/dashboard";

/** The latest people to arrive, newest first, with where they stand. */
export function RecentCandidates({ rows }: { rows: Dashboard["recent"] }) {
  return (
    <section aria-labelledby="recent-title" className="grid content-start gap-3 rounded-md border border-line bg-surface p-5">
      <h2 id="recent-title" className="font-display text-heading-3">
        Recently added
      </h2>
      {rows.length === 0 ? (
        <p className="text-body text-ink-muted">Candidates you upload show here first.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.applicationId} className="flex items-center gap-3">
              <Avatar name={r.name} size="sm" />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <Link href={`/jobs/${r.jobId}/pipeline`} className="truncate text-body-strong text-ink no-underline hover:underline">
                  {r.name}
                </Link>
                <p className="truncate text-caption text-ink-muted">{r.jobTitle}</p>
              </div>
              {r.score != null ? <MatchScore score={r.score} className="shrink-0" /> : <StageChip stage={r.stage} className="shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
