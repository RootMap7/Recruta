import { ArrowRight, Banknote, Clock, PenLine, Plus, ShieldCheck, Smartphone } from "lucide-react";
import { ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { FAQS } from "./content";
import { Photo } from "./people";
import meeting from "./photos/colleagues-laughing.jpg";
import { SectionHeading } from "./section-heading";

const PROMISES = [
  { title: "Every draft is yours to edit", body: "Briefs, ads, scores and summaries all open in an editor. Change a word or rewrite the lot." },
  { title: "Nothing is sent until you approve it", body: "A shortlist pack only accepts summaries you have approved. Clients never see a draft." },
  { title: "Scores come with their evidence", body: "Each verdict quotes the CV, so you can check it in seconds and overrule it when you know better." },
];

/** The navy band: what Recruta will and won't do on its own. */
export function Principle() {
  return (
    <section aria-labelledby="principle-title" className="bg-contrast text-on-contrast">
      <div className="mx-auto grid w-full max-w-content gap-12 px-4 py-16 md:px-6 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <SectionHeading
            id="principle-title"
            eyebrow="How Recruta works with you"
            title="Recruta drafts. You decide."
            lead="Your name is on every shortlist, so your judgement stays in charge of it. Recruta does the reading, the first pass and the paperwork."
            inverse
          />
          <p className="lp-reveal inline-flex h-9 items-center gap-2 justify-self-start rounded-pill bg-mint px-4 text-body font-medium text-on-highlight">
            <Icon icon={PenLine} size={16} />
            Approved by you · 14:20
          </p>
        </div>
        <ul className="grid gap-8 md:grid-cols-3 md:gap-6">
          {PROMISES.map((p) => (
            <li key={p.title} className="lp-reveal grid content-start gap-2 border-t border-on-contrast/25 pt-5">
              <h3 className="font-display text-heading-2">{p.title}</h3>
              <p className="text-body text-on-contrast/80">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const LOCAL = [
  { icon: Banknote, title: "KES and USD", body: "Salaries, fees and invoices in shillings or dollars, written the way you write them: KES 420,000." },
  { icon: Smartphone, title: "M-Pesa on the invoice", body: "Invoices carry your M-Pesa and bank details, with due dates and payment status." },
  { icon: ShieldCheck, title: "Data Protection Act 2019", body: "Consent is recorded with every application, CVs stay in private storage, and one action erases a candidate." },
  { icon: Clock, title: "Nairobi time", body: "Dates and reminders run on Africa/Nairobi time, and phone numbers are kept in +254 format." },
];

export function Kenya() {
  return (
    <section id="kenya" aria-labelledby="kenya-title" className="mx-auto grid w-full max-w-content gap-12 px-4 py-16 md:px-6 lg:py-24">
      <SectionHeading
        id="kenya-title"
        eyebrow="Built for Kenya"
        title="Made for how recruiting works in Nairobi"
        lead="Most recruitment software assumes a team in another market. Recruta starts from a freelance recruiter in Kenya."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LOCAL.map((l) => (
          <li key={l.title} className="lp-reveal grid content-start gap-3 rounded-md border border-line bg-surface p-5">
            <span className="grid size-10 place-items-center rounded-sm bg-blue-soft text-blue-ink">
              <Icon icon={l.icon} size={20} />
            </span>
            <h3 className="font-display text-heading-3">{l.title}</h3>
            <p className="text-body text-ink-muted">{l.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Faq() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-content gap-12 px-4 py-16 md:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16 lg:py-24">
        <SectionHeading id="questions-title" eyebrow="Questions" title="What recruiters ask first" />
        <div className="border-b border-line">
          {FAQS.map((f) => (
            <details key={f.question} className="group border-t border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
                <h3 className="font-display text-heading-3 md:text-heading-2">{f.question}</h3>
                <Icon icon={Plus} size={20} className="shrink-0 text-ink-muted transition-transform duration-200 ease-enter group-open:rotate-45" />
              </summary>
              <p className="max-w-measure pb-5 text-body-lg text-ink-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="mx-auto w-full max-w-content px-4 py-16 md:px-6 lg:py-24">
      <div className="lp-reveal grid gap-8 rounded-lg bg-mint p-6 text-on-highlight md:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-center lg:gap-12">
        <div className="grid justify-items-start gap-6">
          <h2 id="cta-title" className="max-w-2xl font-display text-display text-balance md:text-display-xl">
            Your hiring desk, from brief to placed candidate
          </h2>
          <p className="max-w-measure text-body-lg">Open Recruta and pick up the role where you left it.</p>
          <ButtonLink href="/login" variant="strong" icon={ArrowRight}>
            Sign in to Recruta
          </ButtonLink>
        </div>
        <Photo
          src={meeting}
          alt="Two colleagues laughing together by an office window"
          sizes="(min-width: 1024px) 440px, 100vw"
          className="aspect-[4/3]"
        />
      </div>
    </section>
  );
}
