import { Pencil } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button/button";
import { Tag } from "@/components/ui/tag/tag";
import { formatDate } from "@/lib/dates";
import type { JobDetail } from "@/lib/db/queries/jobs";
import { JOB_STATUS_LABELS, WORK_MODE_LABELS } from "@/lib/labels";
import { JobTabs } from "./job-tabs";

export function JobHeader({ data, candidates }: { data: JobDetail; candidates: number }) {
  const { job, clientName } = data;
  const meta = [job.location, job.workMode && WORK_MODE_LABELS[job.workMode], job.deadline && `Deadline ${formatDate(job.deadline)}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="grid min-w-0 gap-1">
          <p className="text-eyebrow text-blue-ink">
            <Link href={`/clients/${job.clientId}`} className="no-underline hover:underline">
              {clientName}
            </Link>
            {job.confidential ? " · Confidential search" : null}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-heading-1 [view-transition-name:page-title]">{job.title}</h1>
            <Tag color="outline">{JOB_STATUS_LABELS[job.status]}</Tag>
          </div>
          {meta ? <p className="text-body text-ink-muted">{meta}</p> : null}
        </div>
        <ButtonLink href={`/jobs/${job.id}/brief/edit`} variant="secondary" icon={Pencil}>
          Edit brief
        </ButtonLink>
      </header>
      <JobTabs jobId={job.id} candidates={candidates} />
    </>
  );
}

export function JobHeaderSkeleton() {
  return (
    <div role="status" aria-label="Loading job" className="mb-8 grid gap-6">
      <div className="grid gap-2" aria-hidden="true">
        <div className="h-4 w-40 rounded-xs bg-surface-sunken" />
        <div className="h-8 w-72 max-w-full rounded-xs bg-line" />
        <div className="h-5 w-56 max-w-full rounded-xs bg-surface-sunken" />
      </div>
      <div className="h-11 shadow-[inset_0_-1px_0_var(--line)]" aria-hidden="true" />
    </div>
  );
}
