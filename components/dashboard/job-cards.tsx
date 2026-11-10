import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JobCard } from "@/components/job/job-card";
import { Icon } from "@/components/ui/icon";
import type { Dashboard } from "@/lib/db/queries/dashboard";

/** Each open job as a card: who it's for, the facts, where its candidates are, and the way in. */
export function JobCards({ jobs, today }: { jobs: Dashboard["pipeline"]; today: string }) {
  return (
    <section aria-labelledby="active-jobs-title" className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="active-jobs-title" className="flex items-center gap-2 font-display text-heading-2">
          Active jobs
          <span className="rounded-pill bg-blue px-2 py-0.5 font-text text-caption font-semibold text-on-blue tabular-nums">{jobs.length}</span>
        </h2>
        <Link href="/jobs" className="inline-flex min-h-10 items-center gap-1 text-small font-medium text-blue-ink no-underline hover:underline">
          All jobs
          <Icon icon={ArrowRight} size={14} />
        </Link>
      </div>

      {jobs.length === 0 ? (
        <p className="rounded-md border border-line bg-surface p-5 text-body text-ink-muted">
          No open jobs. Open a job and it shows here with its candidates at each stage.
        </p>
      ) : (
        <ul className="grid gap-4 @2xl:grid-cols-2">
          {jobs.map((j) => (
            <JobCard key={j.jobId} job={j} today={today} showStatus={false} headingLevel={3} />
          ))}
        </ul>
      )}
    </section>
  );
}
