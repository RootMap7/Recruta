import { PenLine } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { formatDate, formatTime } from "@/lib/dates";
import { Icon } from "../icon";

type AiInsightProps = {
  /** What this draft is, e.g. "LinkedIn post". Also names the region. */
  heading?: string;
  /** Where the draft came from, e.g. "pasted text" or a file name. */
  source?: string;
  /** When the recruiter approved it. Switches the panel to the approved look and label. */
  approvedAt?: Date | string | null;
  children: ReactNode;
  /** Approve, Edit, Regenerate and the like. */
  actions?: ReactNode;
  className?: string;
};

/**
 * Everything Recruta writes sits in this panel until the recruiter approves it.
 * The label is always "Recruta draft" with the pen icon, never a sparkle. On approval the
 * ground cross-fades from blue to mint (opacity only), and the label says who approved it and when.
 */
export function AiInsight({ heading, source, approvedAt, children, actions, className }: AiInsightProps) {
  const approved = approvedAt != null;
  const name = heading ?? (approved ? "Approved Recruta draft" : "Recruta draft");
  return (
    <section aria-label={name} className={cx("relative isolate grid gap-2 overflow-hidden rounded-md px-4 py-3 md:px-5 md:py-4", className)}>
      <span aria-hidden="true" className={cx("absolute inset-0 -z-10 bg-blue-soft transition-opacity duration-200 ease-enter", approved ? "opacity-0" : "opacity-100")} />
      <span aria-hidden="true" className={cx("absolute inset-0 -z-10 bg-mint-soft transition-opacity duration-200 ease-enter", approved ? "opacity-100" : "opacity-0")} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {heading ? <h3 className="font-display text-heading-3">{heading}</h3> : null}
        <p className={cx("flex flex-wrap items-center gap-1.5 text-caption font-medium", approved ? "text-mint-ink" : "text-blue-ink")}>
          <Icon icon={PenLine} size={14} />
          {approved ? (
            <span>
              Approved by you · {formatDate(approvedAt)}, {formatTime(approvedAt)}
            </span>
          ) : (
            <span>Recruta draft{source ? ` · from ${source}` : ""}</span>
          )}
        </p>
      </div>
      <div className="grid gap-2 text-small text-ink">{children}</div>
      {actions ? <div className="flex flex-wrap items-center gap-2 pt-1">{actions}</div> : null}
    </section>
  );
}
