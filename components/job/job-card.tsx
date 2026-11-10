import { ArrowRight, CalendarClock, MapPin, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { StageChip } from "@/components/ui/stage-chip/stage-chip";
import { Tag } from "@/components/ui/tag/tag";
import { addDays } from "@/lib/calendar";
import { formatDate } from "@/lib/dates";
import { JOB_STATUS_LABELS, WORK_MODE_LABELS } from "@/lib/labels";
import { formatMoneyCompact, type Currency } from "@/lib/money";
import { STAGES, type Stage } from "@/lib/stages";

export type JobCardData = {
  jobId: string;
  title: string;
  status?: keyof typeof JOB_STATUS_LABELS;
  clientName: string;
  confidential: boolean;
  location: string | null;
  workMode: keyof typeof WORK_MODE_LABELS | null;
  employmentType: string | null;
  salaryMinMinor: number | null;
  salaryMaxMinor: number | null;
  salaryCurrency: Currency;
  salaryPeriod: "monthly" | "annual" | null;
  deadline: string | null;
  counts: Partial<Record<Stage, number>>;
  total: number;
};

function salary(j: JobCardData) {
  const parts = [j.salaryMinMinor, j.salaryMaxMinor].filter((v): v is number => v != null);
  if (parts.length === 0) return null;
  const [lo, hi] = [Math.min(...parts), Math.max(...parts)];
  const range =
    lo === hi
      ? formatMoneyCompact({ amountMinor: lo, currency: j.salaryCurrency })
      : `${formatMoneyCompact({ amountMinor: lo, currency: j.salaryCurrency })} – ${formatMoneyCompact({ amountMinor: hi, currency: j.salaryCurrency }).replace(`${j.salaryCurrency} `, "")}`;
  return `${range} ${j.salaryPeriod === "monthly" ? "a month" : "a year"}`;
}

function deadlineNote(deadline: string | null, today: string) {
  if (!deadline) return null;
  if (deadline < today) return { text: `Closed ${formatDate(deadline)}`, soon: false };
  if (deadline <= addDays(today, 7)) return { text: deadline === today ? "Closes today" : `Closes ${formatDate(deadline)}`, soon: true };
  return { text: `Closes ${formatDate(deadline)}`, soon: false };
}

/**
 * One job as a card: who it's for, the facts, where its candidates are, and the way in.
 * Render it inside a <ul>. Shows the job's status unless `showStatus` is off (the dashboard only lists open jobs).
 */
export function JobCard({
  job: j,
  today,
  showStatus = true,
  headingLevel = 2,
}: {
  job: JobCardData;
  today: string;
  showStatus?: boolean;
  /** h2 when the cards are the page's main list, h3 under a section heading. */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const pay = salary(j);
  const close = j.status === "open" || !j.status ? deadlineNote(j.deadline, today) : null;
  const stages = STAGES.filter((s) => j.counts[s]);
  const client = j.confidential ? `${j.clientName} (confidential)` : j.clientName;
  const href = `/jobs/${j.jobId}/pipeline`;

  return (
    <li className="grid content-start gap-4 rounded-md border border-line bg-surface p-5 hover:border-line-strong">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-sm bg-blue-soft font-display text-heading-3 text-blue-ink">
          {j.clientName.trim()[0]?.toUpperCase()}
        </span>
        <div className="grid min-w-0 gap-0.5">
          <p className="truncate text-small text-ink-muted">{client}</p>
          <Heading className="font-display text-heading-3">
            <Link href={href} className="text-ink no-underline hover:underline">
              {j.title}
            </Link>
          </Heading>
        </div>
      </div>

      {(showStatus && j.status) || j.workMode || j.employmentType ? (
        <div className="flex flex-wrap gap-1.5">
          {showStatus && j.status ? <Tag color="outline">{JOB_STATUS_LABELS[j.status]}</Tag> : null}
          {j.workMode ? <Tag color="outline">{WORK_MODE_LABELS[j.workMode]}</Tag> : null}
          {j.employmentType ? <Tag color="outline">{j.employmentType}</Tag> : null}
        </div>
      ) : null}

      <ul className="grid gap-1.5 text-small text-ink-muted">
        <li className="flex items-center gap-2">
          <Icon icon={MapPin} size={14} className="shrink-0" />
          {j.location ?? "Location not set"}
        </li>
        <li className="flex items-center gap-2">
          <Icon icon={Wallet} size={14} className="shrink-0" />
          {pay ?? "Salary not stated"}
        </li>
        <li className="flex items-center gap-2">
          <Icon icon={Users} size={14} className="shrink-0" />
          {j.total} {j.total === 1 ? "candidate" : "candidates"}
        </li>
      </ul>

      {stages.length ? (
        <div className="flex flex-wrap gap-1.5" aria-label="Candidates by stage">
          {stages.map((s) => (
            <span key={s} className="inline-flex items-center gap-1">
              <StageChip stage={s} />
              <span className="text-caption font-medium text-ink tabular-nums">{j.counts[s]}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-small text-ink-subtle">No candidates yet.</p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <ButtonLink href={href} variant="secondary" size="sm" icon={ArrowRight}>
          Open pipeline
        </ButtonLink>
        {close ? (
          <span className={close.soon ? "inline-flex items-center gap-1 text-caption font-medium text-warning" : "inline-flex items-center gap-1 text-caption text-ink-subtle"}>
            <Icon icon={CalendarClock} size={14} />
            {close.text}
          </span>
        ) : null}
      </div>
    </li>
  );
}

/** Card-shaped placeholders in the same grid, so nothing jumps when jobs arrive. */
export function JobCardsSkeleton({ cards = 3, label }: { cards?: number; label: string }) {
  return (
    <div role="status" aria-label={label} className="@container"><div className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} aria-hidden="true" className="grid gap-4 rounded-md border border-line bg-surface p-5">
          <div className="flex items-start gap-3">
            <div className="size-11 rounded-sm bg-surface-sunken" />
            <div className="grid flex-1 gap-2">
              <div className="h-4 w-24 rounded-xs bg-surface-sunken" />
              <div className="h-5 w-40 max-w-full rounded-xs bg-line" />
            </div>
          </div>
          <div className="grid gap-2">
            <div className="h-4 w-32 rounded-xs bg-surface-sunken" />
            <div className="h-4 w-44 rounded-xs bg-surface-sunken" />
            <div className="h-4 w-28 rounded-xs bg-surface-sunken" />
          </div>
          <div className="h-11 border-t border-line pt-4">
            <div className="h-7 w-32 rounded-xs bg-surface-sunken" />
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
