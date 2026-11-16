import { ArrowDown, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { HeroStrip } from "./hero-strip";

const PROOF = ["Built for one recruiter, not a team", "Salaries and fees in KES or USD", "Kenya Data Protection Act 2019"];

/** Headline on the left, the pitch and actions on the right, then a strip of the product at work. */
export function Hero() {
  return (
    <section className="grid gap-12 pt-10 pb-16 md:pt-16 lg:gap-16 lg:pb-20">
      <div className="mx-auto grid w-full max-w-content gap-8 px-4 md:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end lg:gap-16">
        <div className="grid justify-items-start gap-5">
          <p className="text-eyebrow text-blue-ink">Recruitment software for independent recruiters</p>
          <h1 className="font-display text-display text-balance md:text-display-xl">
            Brief to <span className="lp-mark">shortlist</span> in an afternoon
          </h1>
        </div>
        <div className="grid justify-items-start gap-5">
          <p className="max-w-[52ch] text-body-lg text-ink-muted">
            Recruta turns a client&rsquo;s job description into a live ad, screens every CV against the role, and
            builds the shortlist pack and the invoice. It drafts, you decide.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="#how-it-works" variant="primary" icon={ArrowDown}>
              See how it works
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              Sign in
            </ButtonLink>
          </div>
        </div>
      </div>

      <HeroStrip />

      <ul className="mx-auto grid w-full max-w-content gap-2 px-4 text-small text-ink-muted sm:grid-flow-col sm:justify-start sm:gap-8 md:px-6">
        {PROOF.map((line) => (
          <li key={line} className="flex items-center gap-2">
            <Icon icon={Check} size={14} className="shrink-0 text-mint-ink" />
            {line}
          </li>
        ))}
      </ul>
    </section>
  );
}
