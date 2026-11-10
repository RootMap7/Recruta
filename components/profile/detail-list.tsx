import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Detail = { label: string; value: ReactNode; wide?: boolean };

/** Label-over-value pairs in two columns, each row ruled with a hairline. Unknown values show as —. */
export function DetailList({ items, columns = 2 }: { items: Detail[]; columns?: 1 | 2 }) {
  return (
    <dl className={cx("grid gap-x-8", columns === 2 && "sm:grid-cols-2")}>
      {items.map((d) => (
        <div key={d.label} className={cx("grid min-w-0 content-start gap-1 border-b border-line py-3", d.wide && "sm:col-span-2")}>
          <dt className="text-caption text-ink-subtle">{d.label}</dt>
          <dd className="text-body-strong break-words">{d.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A titled panel on the profile page. */
export function ProfilePanel({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  const id = `panel-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={cx("grid content-start gap-2 rounded-md border border-line bg-surface p-5 md:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="font-display text-heading-2">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
