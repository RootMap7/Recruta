import { cx } from "@/lib/cx";

type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  /** On the navy band. */
  inverse?: boolean;
};

/** Eyebrow, a display heading and one lead paragraph: the top of every landing section. */
export function SectionHeading({ id, eyebrow, title, lead, inverse = false }: SectionHeadingProps) {
  return (
    <div className="lp-reveal grid max-w-3xl content-start gap-3 self-start">
      <p className={cx("text-eyebrow", inverse ? "text-mint" : "text-blue-ink")}>{eyebrow}</p>
      <h2 id={id} className="font-display text-heading-1 text-balance md:text-display">
        {title}
      </h2>
      {lead ? <p className={cx("max-w-measure text-body-lg", inverse ? "text-on-contrast/80" : "text-ink-muted")}>{lead}</p> : null}
    </div>
  );
}
