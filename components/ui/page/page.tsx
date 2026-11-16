import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Content column: 1280px, growing to 1920px on large monitors (--container-content), space-4 gutters on phones and space-6 from 768px.
 * Forms use the narrow column so lines and fields stay a readable length.
 */
export function Page({ children, narrow = false, className }: { children: ReactNode; narrow?: boolean; className?: string }) {
  return (
    // From 768px the first line of content sits level with the first sidebar item: 12px padding,
    // 40px wordmark and a 24px gap put it 76px down, which is 56px of top bar plus space-5.
    <div className={cx("mx-auto w-full px-4 pt-8 pb-12 md:px-6 md:pt-5", narrow ? "max-w-3xl" : "max-w-content", className)}>
      {children}
    </div>
  );
}

type PageHeaderProps = {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  /** The screen's one primary action, plus any secondary ones. */
  actions?: ReactNode;
};

/** The page title row. heading-1 gets space-8 above the content that follows. */
export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="grid min-w-0 gap-1">
        {eyebrow ? <p className="text-eyebrow text-blue-ink">{eyebrow}</p> : null}
        <h1 className="font-display text-heading-1 [view-transition-name:page-title]">{title}</h1>
        {description ? <p className="max-w-measure text-body text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
