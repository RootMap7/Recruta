import { Upload } from "lucide-react";
import { Avatar } from "@/components/ui/avatar/avatar";
import { ButtonLink } from "@/components/ui/button/button";
import { EmptyState } from "@/components/ui/empty-state/empty-state";
import { MatchScore } from "@/components/ui/match-score/match-score";
import { StageChip } from "@/components/ui/stage-chip/stage-chip";
import type { Applicant } from "@/lib/db/queries/jobs";
import { STAGES } from "@/lib/stages";


/** Candidates for one job, grouped by stage. The drag-and-drop board replaces this in a later step. */
export function ApplicantList({ jobId, applicants }: { jobId: string; applicants: Applicant[] }) {
  if (applicants.length === 0) {
    return (
      <EmptyState
        icon={Upload}
        title="No candidates yet"
        action={
          <ButtonLink href={`/jobs/${jobId}/upload`} variant="primary" icon={Upload}>
            Upload CVs
          </ButtonLink>
        }
      >
        Upload the CVs you&apos;ve received by email or WhatsApp, or share the apply link. Candidates land here, ready to
        screen.
      </EmptyState>
    );
  }

  const groups = STAGES.map((stage) => ({ stage, rows: applicants.filter((a) => a.stage === stage) })).filter(
    (g) => g.rows.length > 0,
  );

  return (
    <div className="grid gap-8">
      <div className="flex justify-end">
        <ButtonLink href={`/jobs/${jobId}/upload`} variant="secondary" icon={Upload}>
          Upload CVs
        </ButtonLink>
      </div>
      {groups.map(({ stage, rows }) => (
        <section key={stage} aria-label={`${rows.length} in ${stage.replace("_", " ")}`} className="grid gap-3">
          <div className="flex items-center gap-2">
            <StageChip stage={stage} />
            <span className="text-caption text-ink-subtle tabular-nums">{rows.length}</span>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
            {rows.map((a) => (
              <li key={a.applicationId} className="flex items-center gap-3 px-4 py-3 md:px-5">
                <Avatar name={a.fullName} />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="truncate font-display text-heading-3">{a.fullName}</p>
                  <p className="truncate text-small text-ink-muted">
                    {[a.currentTitle, a.currentEmployer].filter(Boolean).join(" · ") || "—"}
                    {a.location ? ` · ${a.location}` : ""}
                  </p>
                </div>
                {a.score == null ? (
                  <span className="shrink-0 text-caption text-ink-subtle">Not screened</span>
                ) : (
                  <MatchScore score={a.score} knockoutFailed={a.knockoutFailed ?? false} className="shrink-0" />
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
