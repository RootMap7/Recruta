import { PenLine, UserCheck } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    title: "Paste the client's brief",
    body: "Drop in the job description as text, PDF or DOCX. Recruta fills in the job record and lists what the client left out.",
    drafts: true,
  },
  {
    title: "Post the ad",
    body: "A full LinkedIn post and a short social post, with the apply link, in a professional or friendly tone.",
    drafts: true,
  },
  {
    title: "Screen every CV",
    body: "Each CV is scored against the role, requirement by requirement, with the evidence quoted from the CV.",
    drafts: true,
  },
  {
    title: "Interview and shortlist",
    body: "Move candidates across the board, take structured notes, and approve a one-page summary for each.",
    drafts: false,
  },
  {
    title: "Place and invoice",
    body: "Send one PDF pack to the client, track the offer, and raise the invoice from the client's fee terms.",
    drafts: false,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="border-y border-line bg-surface">
      <div className="mx-auto grid w-full max-w-content gap-12 px-4 py-16 md:px-6 lg:py-24">
        <SectionHeading
          id="how-it-works-title"
          eyebrow="How it works"
          title="One role, five steps, one desk"
          lead="Recruta follows a job the way you already work it. It does the drafting at each step and hands the decision back to you."
        />
        <div className="relative">
          {/* The track, and the blue line that fills it as the steps scroll into view. */}
          <div aria-hidden="true" className="absolute top-0 bottom-0 left-4.75 w-0.5 bg-line lg:top-4.75 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto">
            <span className="lp-rail absolute inset-0 bg-blue" />
          </div>
          <ol className="grid gap-8 lg:grid-cols-5 lg:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="lp-reveal relative grid grid-cols-[auto_minmax(0,1fr)] gap-4 lg:grid-cols-1 lg:content-start">
                <span className="grid size-10 place-items-center rounded-full border-2 border-blue bg-surface font-display text-heading-3 text-blue-ink">
                  {i + 1}
                </span>
                <div className="grid content-start gap-2">
                  <h3 className="font-display text-heading-2">{s.title}</h3>
                  <p className="text-body text-ink-muted">{s.body}</p>
                  <p
                    className={cx(
                      "mt-1 inline-flex h-6 items-center gap-1.5 justify-self-start rounded-sm px-2 text-caption font-medium",
                      s.drafts ? "bg-blue-soft text-blue-ink" : "bg-surface-sunken text-ink-muted inset-ring inset-ring-line",
                    )}
                  >
                    <Icon icon={s.drafts ? PenLine : UserCheck} size={14} />
                    {s.drafts ? "Recruta drafts, you approve" : "You decide"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
