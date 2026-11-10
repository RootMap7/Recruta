import { Building, Plus } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button/button";
import { EmptyState } from "@/components/ui/empty-state/empty-state";
import { Row, RowList } from "@/components/ui/list/row-list";
import { listClients } from "@/lib/db/queries/lists";
import { formatFeeTerms } from "@/lib/money";

export async function ClientList() {
  const rows = await listClients();
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Building}
        title="No clients yet"
        action={
          <ButtonLink href="/clients/new" variant="primary" icon={Plus}>
            New client
          </ButtonLink>
        }
      >
        Add a client with their contacts and fee terms. Jobs, shortlists and placements for them collect on their page.
      </EmptyState>
    );
  }
  return (
    <RowList label="Clients">
      {rows.map((c) => (
        <Row key={c.id} className="relative hover:bg-surface-sunken md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="grid min-w-0 gap-0.5">
            <h2 className="font-display text-heading-3">
              {/* The link covers the whole row; it is the row's only interactive element. */}
              <Link href={`/clients/${c.id}`} className="no-underline after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus">
                {c.companyName}
              </Link>
            </h2>
            <p className="text-small text-ink-muted">
              {[c.industry, c.location].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 md:flex md:gap-8">
            <div>
              <dt className="text-caption text-ink-subtle">Open jobs</dt>
              <dd className="text-body-strong tabular-nums">{c.openJobs}</dd>
            </div>
            <div>
              <dt className="text-caption text-ink-subtle">Fee</dt>
              <dd className="text-body-strong">{formatFeeTerms(c)}</dd>
            </div>
          </dl>
        </Row>
      ))}
    </RowList>
  );
}
