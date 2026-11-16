import { Bell, CalendarDays, Check, PenLine } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { BriefMock } from "./feature-mocks";
import interview from "./photos/interview.jpg";
import sky from "./photos/sky.jpg";
import meeting from "./photos/team-meeting.jpg";

// From 1600px the strip stops cropping: it fills the content column and the cards share its width.
const frame =
  "lp-card relative h-104 flex-none snap-center overflow-hidden rounded-lg sm:h-110 min-[1600px]:h-120 min-[1600px]:w-auto min-[1600px]:max-w-none min-[1600px]:flex-1";
const card = `${frame} w-[78vw] max-w-66`;
const wideCard = `${frame} w-[86vw] sm:w-96 min-[1600px]:flex-[1.4]`;
const floating = "rounded-md bg-surface shadow-float";

function Backdrop({ src, priority = false }: { src: StaticImageData; priority?: boolean }) {
  return <Image src={src} alt="" fill sizes="(min-width: 1600px) 30vw, (min-width: 640px) 384px, 86vw" quality={90} placeholder="blur" priority={priority} className="lp-card-img object-cover" />;
}

function Label({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <p className="font-display text-heading-2 text-on-highlight">{title}</p>
      <p className="text-small text-on-highlight">{children}</p>
    </div>
  );
}

/** November 2026 starts on a Sunday; the grid runs Monday to Sunday. */
const LEADING_BLANKS = 6;
const TODAY = 16;
const BUSY = new Set([12, 17, 19, 24]);

function CalendarCard() {
  return (
    <div className={cx(card, "grid content-between gap-4 bg-lilac p-5")}>
      <Label title="Built-in calendar">Interviews, client calls and deadlines, synced to your phone.</Label>
      <div className={cx(floating, "lp-float grid gap-3 p-4")}>
        <p className="flex items-center gap-1.5 text-caption font-medium text-ink">
          <Icon icon={CalendarDays} size={14} />
          November 2026
        </p>
        <div className="grid grid-cols-7 gap-y-1 text-center text-caption text-ink-muted tabular-nums">
          {Array.from({ length: LEADING_BLANKS }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
            <span
              key={d}
              className={cx(
                "relative mx-auto grid size-6 place-items-center rounded-full",
                d === TODAY && "bg-blue font-medium text-on-blue",
                BUSY.has(d) && "after:absolute after:bottom-0 after:size-1 after:rounded-full after:bg-blue after:content-['']",
              )}
            >
              {d}
            </span>
          ))}
        </div>
        <p className="flex items-center justify-between gap-2 border-t border-line pt-3 text-caption">
          <span className="font-medium text-ink">Interview · Wanjiru Kamau</span>
          <span className="text-ink-subtle">Thu 19, 10:00</span>
        </p>
      </div>
    </div>
  );
}

/** One candidate on a sky backdrop: the score counts up and the summary is approved, on the hero loop. */
function CandidateCard() {
  const facts = [
    ["Notice", "1 month"],
    ["Source", "LinkedIn"],
  ];
  return (
    <div className={cx(wideCard, "grid place-items-center p-5")}>
      <Backdrop src={sky} priority />
      <div className={cx(floating, "relative grid w-full max-w-80 gap-4 p-4")}>
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lilac font-display text-small font-semibold text-on-highlight">WK</span>
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-display text-heading-3 text-ink">Wanjiru Kamau</span>
            <span className="truncate text-small text-ink-muted">Finance manager · Kilele Group</span>
          </span>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          <div>
            <dt className="text-caption text-ink-subtle">Match</dt>
            <dd
              className="lp-score font-display text-heading-3 text-ink after:content-['%']"
              style={{ "--lp-to": 92 } as CSSProperties}
            />
          </div>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-caption text-ink-subtle">{k}</dt>
              <dd className="text-small font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="relative isolate grid gap-2 overflow-hidden rounded-md px-3 py-3">
          <span className="absolute inset-0 -z-10 bg-blue-soft" />
          <span className="lp-on-approve absolute inset-0 -z-10 bg-mint-soft opacity-0" />
          <p className="relative text-caption font-medium">
            <span className="lp-off-approve flex items-center gap-1.5 text-blue-ink">
              <Icon icon={PenLine} size={14} />
              Recruta draft
            </span>
            <span className="lp-on-approve absolute inset-0 flex items-center gap-1.5 text-mint-ink opacity-0">
              <Icon icon={PenLine} size={14} />
              Approved by you · 14:20
            </span>
          </p>
          <p className="text-small text-ink">Led month-end close for a 40-entity group. CPA-K, eight years in finance.</p>
          <p className="lp-off-approve flex items-center gap-2">
            <span className={buttonClasses({ variant: "primary", size: "sm", className: "lp-press" })}>Approve summary</span>
            <span className={buttonClasses({ variant: "secondary", size: "sm" })}>Edit</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * A strip of the product at work: photographs with pieces of the interface laid over them.
 * It is one picture to assistive tech. Phones swipe through it; wide screens show it centred and cropped.
 */
export function HeroStrip() {
  return (
    <div
      role="img"
      // Phones scroll this strip sideways, so the keyboard must be able to reach it too.
      tabIndex={0}
      aria-label="Recruta at work: an interview booked in the built-in calendar, a candidate scored 92% with an approved summary, a job brief with a gap check, and reminders to follow up."
      className="-my-4 flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-lg px-4 py-4 [scrollbar-width:none] lg:justify-center lg:overflow-hidden lg:px-0 min-[1600px]:mx-auto min-[1600px]:w-full min-[1600px]:max-w-content min-[1600px]:px-6!"
    >
      <div className={card}>
        <Backdrop src={meeting} />
        <p className={cx(floating, "lp-float absolute top-4 left-4 flex items-center gap-2 px-3 py-2 text-caption font-medium text-ink")}>
          <span className="grid size-6 place-items-center rounded-sm bg-mint text-on-highlight">
            <Icon icon={CalendarDays} size={14} />
          </span>
          Client call · 14:30
        </p>
        <p className="lp-float lp-float--late absolute right-4 bottom-4 grid gap-0.5 rounded-md bg-orchid px-4 py-3 text-on-highlight shadow-float">
          <span className="text-caption">Placements this month</span>
          <span className="font-display text-numeral">3</span>
        </p>
      </div>

      <CalendarCard />
      <CandidateCard />

      <div className={cx(card, "grid content-between gap-4 bg-coral p-5")}>
        <Label title="Brief intake">Paste the job description. Recruta fills in the record.</Label>
        <div className={cx(floating, "lp-float lp-float--late p-3")}>
          <BriefMock />
        </div>
      </div>

      <div className={card}>
        <Backdrop src={interview} />
        <div className="absolute inset-x-4 bottom-4 grid gap-2">
          <p className={cx(floating, "lp-float flex items-start gap-2 px-3 py-2.5 text-caption text-ink")}>
            <Icon icon={Bell} size={14} className="mt-0.5 shrink-0 text-blue-ink" />
            <span>
              <span className="font-medium">Reminder.</span> Chase Savanna Foods for interview feedback.
            </span>
          </p>
          <p className="lp-toast flex items-center gap-2 rounded-md bg-contrast px-3 py-2.5 text-caption font-medium text-on-contrast opacity-0 shadow-float">
            <Icon icon={Check} size={14} className="shrink-0 text-mint" />
            Shortlist sent to Amina Wanjiku
          </p>
        </div>
      </div>
    </div>
  );
}
