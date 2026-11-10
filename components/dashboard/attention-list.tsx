import { BellRing, CalendarClock, FileSearch, Receipt, type LucideIcon } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import type { Dashboard } from "@/lib/db/queries/dashboard";

/** What needs doing, in plain words. Only items with something in them are listed. */
export function AttentionList({ attention }: { attention: Dashboard["attention"] }) {
  const rows: { icon: LucideIcon; n: number; text: (n: number) => string }[] = [
    { icon: FileSearch, n: attention.unscreened, text: (n: number) => `${n} ${n === 1 ? "CV" : "CVs"} not screened yet` },
    { icon: BellRing, n: attention.overdueReminders, text: (n: number) => `${n} overdue ${n === 1 ? "reminder" : "reminders"}` },
    { icon: CalendarClock, n: attention.deadlinesThisWeek, text: (n: number) => `${n} application ${n === 1 ? "deadline" : "deadlines"} in the next 7 days` },
    { icon: Receipt, n: attention.overdueInvoices, text: (n: number) => `${n} ${n === 1 ? "invoice is" : "invoices are"} past due` },
  ].filter((r) => r.n > 0);

  return (
    <section aria-labelledby="attention-title" className="grid content-start gap-3 rounded-md border border-line bg-surface p-5">
      <h2 id="attention-title" className="font-display text-heading-3">
        Needs attention
      </h2>
      {rows.length === 0 ? (
        <p className="text-body text-ink-muted">You&apos;re up to date.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((r) => (
            <li key={r.text(r.n)} className="flex items-center gap-2 text-body">
              <Icon icon={r.icon} size={16} className="shrink-0 text-ink-muted" />
              {r.text(r.n)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
