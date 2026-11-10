import type { ReactNode } from "react";

/** A titled panel inside a long form. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6">
      <div className="grid gap-1">
        <h2 className="font-display text-heading-2">{title}</h2>
        {description ? <p className="max-w-measure text-small text-ink-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
