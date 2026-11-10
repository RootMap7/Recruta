import Image from "next/image";
import { cx } from "@/lib/cx";

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export type AvatarSize = "sm" | "md" | "xl";

const sizes: Record<AvatarSize, { box: string; text: string; px: number }> = {
  sm: { box: "size-8", text: "text-caption", px: 32 },
  md: { box: "size-10", text: "text-small", px: 40 },
  xl: { box: "size-40", text: "text-display", px: 160 },
};

type AvatarProps = {
  name: string;
  size?: AvatarSize;
  /**
   * The recruiter's own photo. Candidates never get one: they are always initials on lilac,
   * so screening views hide faces (bias guard).
   */
  src?: string | null;
  className?: string;
};

/** A person as initials on lilac, or the recruiter's photo. Decorative: the name is always written nearby. */
export function Avatar({ name, size = "md", src, className }: AvatarProps) {
  const s = sizes[size];
  const box = cx("relative grid shrink-0 place-items-center overflow-hidden rounded-full", s.box, className);
  if (src) {
    return (
      <span aria-hidden="true" className={cx(box, "bg-surface-sunken")}>
        {/* Served by an authenticated route, already resized to 512px, so it skips the optimiser. */}
        <Image src={src} alt="" width={s.px} height={s.px} unoptimized className="size-full object-cover" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={cx(box, "bg-lilac font-display font-semibold text-on-highlight", s.text)}>
      {initials(name)}
    </span>
  );
}
