import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "../icon";

type EmptyStateProps = {
  icon: LucideIcon;
  /** What will appear here, as a short headline. */
  title: string;
  children: ReactNode;
  /** The one action that fills this screen. */
  action?: ReactNode;
  className?: string;
};

/** A designed empty screen: says what will appear and gives the one action that fills it. */
export function EmptyState({ icon, title, children, action, className }: EmptyStateProps) {
  return (
    <section
      className={cx(
        "grid justify-items-start gap-4 rounded-lg border border-line bg-surface px-5 py-8 md:px-8 md:py-12",
        className,
      )}
    >
      <span className="inline-flex size-12 items-center justify-center rounded-pill bg-surface-sunken text-ink-muted inset-ring inset-ring-line">
        <Icon icon={icon} size={24} />
      </span>
      <div className="grid gap-2">
        <h2 className="font-display text-heading-1 md:text-display">{title}</h2>
        <div className="max-w-measure text-body-lg text-ink-muted">{children}</div>
      </div>
      {action ? <div className="pt-2">{action}</div> : null}
    </section>
  );
}
