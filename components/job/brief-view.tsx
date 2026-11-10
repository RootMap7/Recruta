import { AiInsight } from "@/components/ui/ai-insight/ai-insight";
import type { JobDetail } from "@/lib/db/queries/jobs";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/dates";

const panel = "grid content-start gap-4 rounded-md border border-line bg-surface p-5 md:p-6";

function salary(job: JobDetail["job"]) {
  const { salaryMinMinor: min, salaryMaxMinor: max, salaryCurrency: currency, salaryPeriod } = job;
  if (min == null && max == null) return "Not stated";
  const per = salaryPeriod === "monthly" ? " a month" : " a year";
  if (min != null && max != null && min !== max) {
    return `${formatMoney({ amountMinor: min, currency })} – ${formatMoney({ amountMinor: max, currency }).replace(`${currency} `, "")}${per}`;
  }
  return `${formatMoney({ amountMinor: (min ?? max)!, currency })}${per}${min == null ? " (top)" : max == null ? " (from)" : ""}`;
}

function List({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <section className={panel} aria-label={title}>
      <h2 className="font-display text-heading-2">{title}</h2>
      {items.length === 0 ? (
        <p className="text-body text-ink-subtle">{empty}</p>
      ) : (
        <ul className="grid max-w-measure list-disc gap-1.5 pl-5 text-body marker:text-ink-subtle">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The job record, key facts first. */
export function BriefView({ data }: { data: JobDetail }) {
  const { job } = data;
  const facts: [string, string][] = [
    ["Salary", salary(job)],
    ["Experience", job.minYears == null ? "—" : `${job.minYears}+ years`],
    ["Employment type", job.employmentType ?? "—"],
    ["Start date", job.startDate ?? "—"],
    ["Deadline", formatDate(job.deadline)],
    ["Apply link", `/apply/${job.applySlug}`],
  ];

  return (
    <div className="grid gap-6">
      {job.briefApprovedAt ? (
        <AiInsight approvedAt={job.briefApprovedAt}>
          <p>This brief started as a Recruta draft from the client&apos;s job description. You checked and approved it.</p>
        </AiInsight>
      ) : null}
      <section aria-label="Key facts" className={panel}>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-caption text-ink-subtle">{label}</dt>
              <dd className={label === "Apply link" ? "font-mono text-code break-all" : "text-body-strong"}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <List title="Must-haves" items={job.mustHaves} empty="None yet. Screening needs at least one." />
        <List title="Nice-to-haves" items={job.niceToHaves} empty="None." />
        <List title="Qualifications" items={job.qualifications} empty="None stated." />
        <List title="Benefits" items={job.benefits} empty="None stated." />
      </div>
      <List title="Responsibilities" items={job.responsibilities} empty="None stated." />
      {job.questionsForClient.length > 0 ? (
        <List title="Questions for the client" items={job.questionsForClient} empty="" />
      ) : null}
    </div>
  );
}
