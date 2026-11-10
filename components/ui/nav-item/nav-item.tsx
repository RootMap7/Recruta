import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "../icon";

type NavItemProps = Omit<ComponentProps<typeof Link>, "children"> & {
  icon: LucideIcon;
  label: string;
  /** The current section. It becomes the only filled pill in the sidebar. */
  current?: boolean;
};

/** A sidebar link: a 16px line icon and a label. */
export function NavItem({ icon, label, current = false, className, ...rest }: NavItemProps) {
  return (
    <Link
      aria-current={current ? "page" : undefined}
      className={cx(
        "relative flex h-8.5 items-center gap-2 rounded-pill px-3 text-small leading-none no-underline",
        // Hit area reaches 40px (44px on touch) without changing the drawn pill.
        "before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] pointer-coarse:h-11 pointer-coarse:before:inset-y-0",
        current
          ? "bg-blue font-medium text-on-blue"
          : "text-ink-muted hover:bg-surface-sunken hover:text-ink",
        className,
      )}
      {...rest}
    >
      <Icon icon={icon} size={16} className="shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}

/** Vertical list of NavItems. */
export function NavList({ className, ...rest }: ComponentProps<"nav">) {
  return <nav className={cx("grid gap-0.5", className)} {...rest} />;
}
