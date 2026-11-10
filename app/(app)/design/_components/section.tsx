import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type SectionProps = {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

export function Section({ id, title, description, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-6 gap-4">
      <div className="grid gap-1">
        <h2 id={`${id}-title`} className="font-display text-heading-2 text-ink">
          {title}
        </h2>
        {description ? <p className="max-w-measure text-body text-ink-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("min-w-0 rounded-md border border-line bg-surface p-5 md:p-6", className)}>{children}</div>
  );
}

/** A small caption above a group of examples. */
export function Label({ children }: { children: ReactNode }) {
  return <p className="text-caption text-ink-subtle">{children}</p>;
}

export function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("flex flex-wrap items-center gap-3", className)}>{children}</div>;
}
