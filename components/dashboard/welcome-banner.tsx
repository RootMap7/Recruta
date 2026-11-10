import { Plus, Upload } from "lucide-react";
import { ButtonLink } from "@/components/ui/button/button";

type Props = {
  greeting: string;
  dateLabel: string;
  summary: string;
  /** Where Upload CVs goes: the only open job's upload page, or the job list to pick one. */
  uploadHref: string;
};

/**
 * The dashboard's opening: navy ground, a greeting, one line about the week and the two main
 * actions. The shapes echo the Recruta cover in Figma and are decoration only.
 */
export function WelcomeBanner({ greeting, dateLabel, summary, uploadHref }: Props) {
  return (
    <section className="relative isolate overflow-hidden rounded-lg bg-contrast px-5 py-6 text-on-contrast md:px-8 md:py-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[42%] md:block">
        <span className="absolute -top-6 left-[8%] h-[120%] w-[22%] rounded-lg bg-blue" />
        <span className="absolute -top-4 left-[36%] h-[46%] w-[24%] rounded-lg bg-mint" />
        <span className="absolute top-[14%] left-[66%] size-16 rounded-full bg-coral" />
        <span className="absolute bottom-[18%] left-[38%] h-9 w-[30%] rotate-[-8deg] rounded-pill bg-sun" />
        <span className="absolute bottom-[6%] left-[70%] h-8 w-[26%] rotate-[6deg] rounded-pill bg-mint" />
      </div>
      <div className="grid max-w-xl gap-3">
        <p className="text-eyebrow text-mint">{dateLabel}</p>
        <h1 className="font-display text-heading-1 md:text-display">{greeting}</h1>
        <p className="max-w-measure text-body-lg text-on-contrast/80">{summary}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          <ButtonLink href="/jobs/new" variant="primary" icon={Plus}>
            New job
          </ButtonLink>
          <ButtonLink href={uploadHref} variant="secondary" icon={Upload}>
            Upload CVs
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
