import { PenLine } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Tag, type TagColor } from "@/components/ui/tag/tag";
import { cx } from "@/lib/cx";

/*
 * Small pictures of the product for the feature tiles. They are illustrations, not live UI:
 * each is hidden from assistive tech, and the tile's own heading and text say what it shows.
 */

const well = "rounded-md border border-line bg-surface-sunken";
const draftLabel = "flex items-center gap-1.5 text-caption font-medium text-blue-ink";

export function BriefMock() {
  const fields = [
    ["Title", "Finance manager"],
    ["Location", "Nairobi · Hybrid"],
    ["Experience", "8+ years"],
    ["Must have", "CPA-K, IFRS reporting"],
  ];
  return (
    <div aria-hidden="true" className="grid gap-3">
      <dl className={cx(well, "grid grid-cols-2 gap-x-4 gap-y-3 p-4")}>
        {fields.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-caption text-ink-subtle">{k}</dt>
            <dd className="truncate text-small font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="flex items-start gap-2 rounded-md bg-warning-soft px-4 py-3 text-small text-warning">
        <span className="mt-1.25 size-2.5 shrink-0 rounded-[2px] inset-ring inset-ring-warning" />
        <span>
          <span className="font-medium">Gap check.</span> Salary range not stated. Ask the client before you post.
        </span>
      </p>
    </div>
  );
}

export function AdsMock() {
  return (
    <div aria-hidden="true" className="grid gap-2 rounded-md bg-blue-soft px-4 py-3">
      <p className={draftLabel}>
        <Icon icon={PenLine} size={14} />
        Recruta draft · LinkedIn post
      </p>
      <div className="lp-stream grid gap-1.5 text-small text-ink">
        <p className="font-medium">We&rsquo;re hiring: Finance manager, Nairobi (hybrid)</p>
        <p>Lead month-end close and group reporting for a growing food business.</p>
        <p>You bring CPA-K, IFRS reporting and eight years in finance.</p>
        <p>Apply by 28 Nov 2026 at the link below.</p>
        <p className="text-blue-ink">#Hiring #NairobiJobs #FinanceManager</p>
      </div>
    </div>
  );
}

const REQS = [
  { status: "Met", name: "CPA-K qualified", evidence: "“CPA-K, 2017”", tone: "text-mint-ink", shape: "bg-mint inset-ring inset-ring-mint-ink" },
  { status: "Partial", name: "IFRS group reporting", evidence: "“supported IFRS consolidation”", tone: "text-warning", shape: "inset-ring inset-ring-warning" },
  { status: "Missing", name: "SAP experience", evidence: "Not mentioned in the CV", tone: "text-danger", shape: "inset-ring-[1.5px] inset-ring-danger" },
];

export function ScreeningMock() {
  return (
    <ul aria-hidden="true" className="grid divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
      {REQS.map((r) => (
        <li key={r.name} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 px-4 py-3">
          <span className={cx("flex items-center gap-1.5 self-start text-caption font-semibold", r.tone)}>
            <span className={cx("relative size-2.5 shrink-0 overflow-hidden rounded-[2px]", r.shape)}>
              {r.status === "Partial" ? <span className="absolute inset-y-0 left-0 w-1/2 bg-warning" /> : null}
            </span>
            {r.status}
          </span>
          <span className="grid min-w-0">
            <span className="text-small font-medium text-ink">{r.name}</span>
            <span className="truncate text-caption text-ink-muted italic">{r.evidence}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function MiniCard({ name, sub, score, strong = false, className, children }: { name: string; sub: string; score: number; strong?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cx("relative grid h-16 grid-cols-[minmax(0,1fr)] content-center gap-1 rounded-sm border border-line bg-surface px-3", className)}>
      {children}
      <span className="flex items-center justify-between gap-2">
        <span className="truncate text-small font-medium text-ink">{name}</span>
        <span
          className={cx(
            "inline-flex shrink-0 items-baseline gap-0.5 rounded-pill px-2 py-0.5 font-display text-caption font-semibold",
            strong ? "bg-mint text-on-highlight" : "bg-blue-soft text-blue-ink",
          )}
        >
          {score}
          <small className="text-[10px] font-medium">%</small>
        </span>
      </span>
      <span className="truncate text-caption text-ink-subtle">{sub}</span>
    </div>
  );
}

function Column({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={cx("min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-lg border border-line bg-surface-sunken p-3", className ?? "grid")}>
      <p className="truncate px-1 font-display text-body font-semibold text-ink">{title}</p>
      {children}
    </div>
  );
}

/** A card lifts out of Screened and settles in Interview, on a loop. */
export function PipelineMock() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <Column title="Screened">
        <MiniCard name="Wanjiru Kamau" sub="Kilele Group" score={92} strong className="lp-drag z-10">
          <span className="lp-drag-lift pointer-events-none absolute -inset-px rounded-sm border border-blue opacity-0 shadow-float" />
        </MiniCard>
        <MiniCard name="Brian Otieno" sub="Mara Logistics" score={78} />
      </Column>
      <Column title="Interview">
        <div className="lp-slot h-16 rounded-sm border border-dashed border-line-strong opacity-0" />
        <MiniCard name="Mercy Njeri" sub="Tana Capital" score={85} strong />
      </Column>
      <Column title="Shortlisted" className="hidden sm:grid">
        <MiniCard name="David Mwangi" sub="Rift Valley Tea" score={88} strong />
      </Column>
    </div>
  );
}

export function PackMock() {
  const page = "absolute inset-0 rounded-md border border-line bg-surface";
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[4/5] w-full max-w-48">
      <span className={cx(page, "lp-page-back lp-fan-back")} />
      <span className={cx(page, "lp-page-mid lp-fan-mid")} />
      <div className="absolute inset-0 grid content-between rounded-md bg-contrast p-4 text-on-contrast">
        <span className="h-10 w-16 rounded-sm bg-mint" />
        <span className="grid gap-1">
          <span className="text-caption text-on-contrast/80">Shortlist for Savanna Foods</span>
          <span className="font-display text-heading-2">Finance manager, Nairobi</span>
          <span className="text-caption text-on-contrast/80">3 candidates · 14 Nov 2026</span>
        </span>
      </div>
    </div>
  );
}

export function SummaryMock() {
  const fields = [
    ["Expected salary", "KES 450,000"],
    ["Notice period", "1 month"],
    ["Earliest start", "5 Jan 2027"],
  ];
  return (
    <div aria-hidden="true" className="grid gap-3">
      <dl className={cx(well, "grid gap-3 p-4")}>
        {fields.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4">
            <dt className="text-caption text-ink-subtle">{k}</dt>
            <dd className="text-small font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-1.5 rounded-md bg-blue-soft px-4 py-3">
        <p className={draftLabel}>
          <Icon icon={PenLine} size={14} />
          Recruta draft · from interview notes
        </p>
        <p className="text-small text-ink">Calm, exact and commercially minded. Ready to lead a team of six.</p>
      </div>
    </div>
  );
}

export function InvoiceMock() {
  const chip =
    "inline-flex h-5.5 items-center gap-1.5 rounded-sm px-2 text-caption font-medium leading-none before:size-1.5 before:rounded-full before:bg-current before:content-['']";
  return (
    <div aria-hidden="true" className={cx(well, "grid gap-3 p-4")}>
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-code text-ink-muted">INV-2026-014</span>
        <span className="relative">
          <span className={cx(chip, "lp-off-paid bg-blue-soft text-blue-ink")}>Sent</span>
          <span className={cx(chip, "lp-on-paid absolute top-0 right-0 bg-mint-soft text-mint-ink opacity-0")}>Paid</span>
        </span>
      </div>
      <p className="font-display text-numeral text-ink">KES 756,000</p>
      <p className="text-caption text-ink-subtle">15% of annual salary · Due 14 Dec 2026 · M-Pesa or bank</p>
    </div>
  );
}

const POOL: [string, TagColor][][] = [
  [
    ["Strong finance", "mint"],
    ["Open to relocation", "coral"],
    ["CPA-K", "sun"],
    ["Mombasa", "aqua"],
    ["Notice: 1 month", "lilac"],
    ["Great with clients", "orchid"],
    ["IFRS", "sun"],
    ["Remote only", "aqua"],
  ],
  [
    ["Senior accountant", "lilac"],
    ["Speaks French", "orchid"],
    ["Kisumu", "coral"],
    ["Team lead", "mint"],
    ["Available now", "sun"],
    ["FMCG", "aqua"],
    ["Call back in March", "lilac"],
    ["Payroll", "coral"],
  ],
];

/** Two rows of the recruiter's own tags, drifting in opposite directions. */
export function TalentPoolMock() {
  return (
    <div aria-hidden="true" className="lp-marquee-wrap -mx-5 grid gap-2 overflow-hidden md:-mx-6">
      {POOL.map((row, i) => (
        <div key={i} className={cx("lp-marquee", i === 1 && "lp-marquee--back")}>
          {/* Four copies, so half the strip is always wider than the tile. */}
          {[0, 1, 2, 3].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-2 pr-2">
              {row.map(([label, color]) => (
                <Tag key={label} color={color}>
                  {label}
                </Tag>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
