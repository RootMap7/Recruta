import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "../icon";

type BarItemProps = Omit<ComponentProps<typeof Link>, "children"> & {
  icon: LucideIcon;
  label: string;
  current?: boolean;
};

/** A bottom-bar link on phones: icon over a short label. The current icon sits in the blue pill. */
export function BarItem({ icon, label, current = false, className, ...rest }: BarItemProps) {
  return (
    <Link
      aria-current={current ? "page" : undefined}
      className={cx(
        "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-caption leading-none no-underline",
        "focus-visible:-outline-offset-2",
        current ? "font-medium text-ink" : "text-ink-muted",
        className,
      )}
      {...rest}
    >
      <span
        className={cx(
          "inline-flex h-7 w-12 items-center justify-center rounded-pill",
          current ? "bg-blue text-on-blue" : "text-current",
        )}
      >
        <Icon icon={icon} size={20} />
      </span>
      <span className="max-w-full truncate">{label}</span>
    </Link>
  );
}
