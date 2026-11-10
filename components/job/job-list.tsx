import { Briefcase, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button/button";
import { EmptyState } from "@/components/ui/empty-state/empty-state";
import { dayKey } from "@/lib/calendar";
import { listJobs } from "@/lib/db/queries/lists";
import { JobCard } from "./job-card";

/** All jobs as cards in a grid that follows the content width: one column, two from 576px, three from 896px. */
export async function JobList() {
  const jobs = await listJobs();
  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No jobs yet"
        action={
          <ButtonLink href="/jobs/new" variant="primary" icon={Plus}>
            New job
          </ButtonLink>
        }
      >
        Paste a client&apos;s job description and Recruta drafts the job record, the ads and the questions to ask the
        client. You check each one before it&apos;s used.
      </EmptyState>
    );
  }
  const today = dayKey(new Date());
  return (
    <div className="@container">
      <ul aria-label="Jobs" className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
        {jobs.map((j) => (
          <JobCard key={j.jobId} job={j} today={today} />
        ))}
      </ul>
    </div>
  );
}
