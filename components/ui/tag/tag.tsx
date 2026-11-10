import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export const TAG_COLORS = ["mint", "coral", "orchid", "sun", "aqua", "lilac"] as const;
export type TagColor = (typeof TAG_COLORS)[number];

const colors: Record<TagColor | "outline", string> = {
  mint: "bg-mint text-on-highlight",
  coral: "bg-coral text-on-highlight",
  orchid: "bg-orchid text-on-highlight",
  sun: "bg-sun text-on-highlight",
  aqua: "bg-aqua text-on-highlight",
  lilac: "bg-lilac text-on-highlight",
  outline: "bg-transparent text-ink-muted inset-ring inset-ring-line-strong",
};

type TagProps = {
  /** A highlight colour for the recruiter's own tags; outline for facts like work mode. */
  color: TagColor | "outline";
  children: ReactNode;
  className?: string;
};

/** Bright pill for a recruiter tag. Colour carries no meaning. */
export function Tag({ color, children, className }: TagProps) {
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-pill px-2.5 text-caption font-medium leading-none",
        colors[color],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * A stable default colour for a tag name, so the same tag always looks the same.
 * A colour the recruiter picks and saves wins over this.
 */
export function defaultTagColor(name: string): TagColor {
  let hash = 0;
  for (const ch of name.trim().toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return TAG_COLORS[hash % TAG_COLORS.length];
}

type TagListProps = {
  tags: { label: string; color?: TagColor }[];
  /** Cards show three highlight tags at most; the rest collapse into "+2". */
  max?: number;
  className?: string;
  children?: ReactNode;
};

/** A row of highlight tags, with any extra content (such as a stage chip) at the end. */
export function TagList({ tags, max = 3, className, children }: TagListProps) {
  const shown = tags.slice(0, max);
  const hidden = tags.length - shown.length;
  return (
    <div className={cx("flex flex-wrap items-center gap-1.5", className)}>
      {shown.map((t) => (
        <Tag key={t.label} color={t.color ?? defaultTagColor(t.label)}>
          {t.label}
        </Tag>
      ))}
      {hidden > 0 ? (
        <Tag color="outline">
          <span aria-hidden="true">+{hidden}</span>
          <span className="sr-only">
            {hidden} more {hidden === 1 ? "tag" : "tags"}: {tags.slice(max).map((t) => t.label).join(", ")}
          </span>
        </Tag>
      ) : null}
      {children}
    </div>
  );
}
