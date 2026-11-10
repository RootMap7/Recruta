import type { LucideIcon } from "lucide-react";

type IconProps = {
  icon: LucideIcon;
  /** 16 in buttons and nav, 14 in labels. */
  size?: 14 | 16 | 20 | 24;
  className?: string;
  /** Give a label only when the icon stands alone. Otherwise it is hidden from screen readers. */
  label?: string;
};

/** Lucide line icon at the Recruta stroke (1.75px, round caps and joins). */
export function Icon({ icon: Glyph, size = 16, className, label }: IconProps) {
  return (
    <Glyph
      width={size}
      height={size}
      strokeWidth={1.75}
      className={className}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
    />
  );
}
