import Image from "next/image";
import Link from "next/link";
import icon from "@/app/icon.png";
import { ButtonLink } from "@/components/ui/button/button";
import { Wordmark } from "@/components/ui/wordmark";

const SECTIONS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#kenya", label: "Built for Kenya" },
  { href: "#questions", label: "Questions" },
];

export function SiteHeader() {
  return (
    <header className="lp-header sticky top-0 z-20 bg-canvas">
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-6 px-4 md:px-6">
        <Link href="/" aria-label="Recruta home" className="flex h-11 items-center gap-2 rounded-xs no-underline">
          {/* The same mark as the browser tab icon. Decorative: the link is already named. */}
          <Image src={icon} alt="" width={28} height={28} priority className="size-7 rounded-sm" />
          <Wordmark />
        </Link>
        <nav aria-label="On this page" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {SECTIONS.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  className="flex h-10 items-center rounded-pill px-3 text-body text-ink-muted no-underline transition-colors duration-120 hover:bg-surface hover:text-ink"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href="/login" variant="strong">
          Sign in
        </ButtonLink>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-contrast text-on-contrast">
      <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="grid gap-1">
          <Wordmark className="text-on-contrast" />
          <p className="text-small text-on-contrast/80">Recruitment software for independent recruiters. Nairobi, Kenya.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {[...SECTIONS, { href: "/login", label: "Sign in" }].map((s) => (
              <li key={s.href}>
                <a href={s.href} className="flex h-11 items-center text-small text-on-contrast/80 hover:text-on-contrast">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
