import { Mail, Pencil, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page/page";
import { Tag } from "@/components/ui/tag/tag";
import { formatDate } from "@/lib/dates";
import type { ClientDetail as ClientDetailData } from "@/lib/db/queries/clients";
import { JOB_STATUS_LABELS } from "@/lib/labels";
import { formatFeeTerms } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { DeleteClient } from "./delete-client";

const panel = "grid content-start gap-4 rounded-md border border-line bg-surface p-5 md:p-6";

export function ClientDetail({ data }: { data: ClientDetailData }) {
  const { client, contacts, jobs } = data;
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

  return (
    <>
      <PageHeader
        title={client.companyName}
        description={[client.industry, client.location].filter(Boolean).join(" · ") || undefined}
        actions={
          <>
            <ButtonLink href={`/clients/${client.id}/edit`} variant="secondary" icon={Pencil}>
              Edit client
            </ButtonLink>
            <ButtonLink href={`/jobs/new?client=${client.id}`} variant="primary" icon={Plus}>
              New job
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid content-start gap-6">
          <section aria-labelledby="fee-title" className={panel}>
            <h2 id="fee-title" className="font-display text-heading-2">Fee terms</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <dt className="text-caption text-ink-subtle">Fee</dt>
                <dd className="font-display text-heading-3">{formatFeeTerms(client)}</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-subtle">Payment terms</dt>
                <dd className="text-body-strong">{days(client.paymentTermsDays)}</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-subtle">Guarantee</dt>
                <dd className="text-body-strong">{days(client.guaranteeDays)}</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-subtle">Invoice currency</dt>
                <dd className="text-body-strong">{client.feeCurrency}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="contacts-title" className={panel}>
            <h2 id="contacts-title" className="font-display text-heading-2">Contacts</h2>
            {contacts.length === 0 ? (
              <p className="text-body text-ink-muted">No contacts yet. Add one so you know who gets the shortlist.</p>
            ) : (
              <ul className="grid gap-4">
                {contacts.map((c) => (
                  <li key={c.id} className="grid gap-1">
                    <p className="text-body-strong">
                      {c.name}
                      {c.role ? <span className="font-normal text-ink-muted"> · {c.role}</span> : null}
                    </p>
                    <div className="flex flex-wrap gap-x-4">
                      {c.email ? (
                        <a href={`mailto:${c.email}`} className="inline-flex min-h-10 items-center gap-1.5 text-small break-all text-link underline-offset-2 hover:underline">
                          <Icon icon={Mail} size={14} />
                          {c.email}
                        </a>
                      ) : null}
                      {c.phone ? (
                        <a href={`tel:${c.phone}`} className="inline-flex min-h-10 items-center gap-1.5 text-small text-link tabular-nums underline-offset-2 hover:underline">
                          <Icon icon={Phone} size={14} />
                          {formatPhone(c.phone)}
                        </a>
                      ) : null}
                      {!c.email && !c.phone ? <span className="text-small text-ink-subtle">No email or phone</span> : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {client.notes ? (
            <section aria-labelledby="notes-title" className={panel}>
              <h2 id="notes-title" className="font-display text-heading-2">Notes</h2>
              <p className="max-w-measure text-body whitespace-pre-line text-ink-muted">{client.notes}</p>
            </section>
          ) : null}
        </div>

        <div className="grid content-start gap-6">
          <section aria-labelledby="jobs-title" className={panel}>
            <h2 id="jobs-title" className="font-display text-heading-2">Jobs</h2>
            {jobs.length === 0 ? (
              <p className="text-body text-ink-muted">No jobs for this client yet. Use New job to open one.</p>
            ) : (
              <ul className="divide-y divide-line">
                {jobs.map((j) => (
                  <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <Link href={`/jobs/${j.id}/pipeline`} className="text-body-strong text-ink underline-offset-2 hover:underline">
                        {j.title}
                      </Link>
                      <Tag color="outline">{JOB_STATUS_LABELS[j.status]}</Tag>
                    </span>
                    <span className="text-small text-ink-subtle">Deadline {formatDate(j.deadline)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <DeleteClient clientId={client.id} companyName={client.companyName} jobCount={jobs.length} />
        </div>
      </div>

      <p className="mt-8">
        <Link href="/clients" className="text-small text-ink-muted underline underline-offset-2 hover:text-ink">
          Back to clients
        </Link>
      </p>
    </>
  );
}
