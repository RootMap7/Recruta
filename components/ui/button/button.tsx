import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "../icon";

export type ButtonVariant = "primary" | "strong" | "secondary" | "ghost" | "danger";
export type ButtonSize = "default" | "sm";

const base =
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs border " +
  "font-text font-medium leading-none no-underline select-none cursor-pointer " +
  "disabled:cursor-not-allowed disabled:opacity-45 " +
  // Invisible hit area so the target is at least 40px (44px on touch) without changing the drawn size.
  "before:absolute before:inset-x-0 before:content-['']";

const sizes: Record<ButtonSize, string> = {
  default: "h-9 px-4 text-body before:-inset-y-0.5 pointer-coarse:h-11 pointer-coarse:before:inset-y-0",
  sm: "h-7 px-3 text-small before:-inset-y-1.5 pointer-coarse:before:-inset-y-2",
};

const variants: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-blue text-on-blue hover:not-disabled:bg-blue-strong active:not-disabled:bg-blue-strong",
  strong: "border-transparent bg-contrast text-on-contrast hover:not-disabled:bg-contrast/90",
  secondary: "bg-surface text-ink border-line-strong hover:not-disabled:border-ink",
  ghost: "border-transparent bg-transparent text-ink-muted hover:not-disabled:bg-surface-sunken hover:not-disabled:text-ink",
  danger: "bg-surface text-danger border-danger hover:not-disabled:bg-danger-soft",
};

export function buttonClasses({
  variant = "secondary",
  size = "default",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cx(base, sizes[size], variants[variant], className);
}

type OwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** A 16px line icon shown before the label. */
  icon?: LucideIcon;
  children: ReactNode;
};

export type ButtonProps = OwnProps & Omit<ComponentProps<"button">, keyof OwnProps>;

/**
 * Primary is the next step in the hiring flow (one per screen). Strong is for sends that
 * leave Recruta. Secondary for everything else, ghost for Cancel, danger only for deletes.
 */
export function Button({ variant, size, icon, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...rest}>
      {icon ? <Icon icon={icon} size={16} /> : null}
      {children}
    </button>
  );
}

export type ButtonLinkProps = OwnProps & Omit<ComponentProps<typeof Link>, keyof OwnProps>;

/** A link that looks like a button, for navigation such as "New job". */
export function ButtonLink({ variant, size, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...rest}>
      {icon ? <Icon icon={icon} size={16} /> : null}
      {children}
    </Link>
  );
}
