import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** A bordered list of rows on a surface: the default way to show records before tables earn their place. */
export function RowList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
      {children}
    </ul>
  );
}

export function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <li className={cx("grid gap-3 px-4 py-4 md:px-5", className)}>{children}</li>;
}

/** Skeleton rows shaped like the real ones, so nothing jumps when data arrives. */
export function RowListSkeleton({ rows = 3, label }: { rows?: number; label: string }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid gap-2 px-4 py-4 md:px-5" aria-hidden="true">
          <div className="h-5.5 w-48 max-w-full rounded-xs bg-line" />
          <div className="h-4 w-72 max-w-full rounded-xs bg-surface-sunken" />
        </div>
      ))}
    </div>
  );
}
