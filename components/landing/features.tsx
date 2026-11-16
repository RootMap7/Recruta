import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { AdsMock, BriefMock, InvoiceMock, PackMock, PipelineMock, ScreeningMock, SummaryMock, TalentPoolMock } from "./feature-mocks";
import { SectionHeading } from "./section-heading";

type TileProps = {
  eyebrow: string;
  title: string;
  body: string;
  /** Grid span from 1024px, where the grid has six columns. */
  span: string;
  children: ReactNode;
};

function Tile({ eyebrow, title, body, span, children }: TileProps) {
  return (
    <li className={cx("lp-reveal lp-reveal--tall", span)}>
      <article className="lp-tile grid h-full content-between gap-6 overflow-hidden rounded-md border border-line bg-surface p-5 md:p-6">
        <div className="grid gap-2">
          <p className="text-eyebrow text-blue-ink">{eyebrow}</p>
          <h3 className="font-display text-heading-2">{title}</h3>
          <p className="max-w-measure text-body text-ink-muted">{body}</p>
        </div>
        {children}
      </article>
    </li>
  );
}

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto grid w-full max-w-content gap-12 px-4 py-16 md:px-6 lg:py-24">
      <SectionHeading
        id="features-title"
        eyebrow="Features"
        title="Everything a solo recruiter runs, in one place"
        lead="An applicant tracking system sized for one person: no seats, no roles, no setup. Each part hands its work to the next."
      />
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Tile
          span="lg:col-span-3"
          eyebrow="Step 1 · Brief intake"
          title="From job description to job record"
          body="Paste the client's JD or upload a PDF or DOCX. Recruta fills in title, location, salary, must-haves and deadline, and tells you what to ask the client."
        >
          <BriefMock />
        </Tile>
        <Tile
          span="lg:col-span-3"
          eyebrow="Step 2 · Job ads"
          title="A LinkedIn post and a short post, ready to edit"
          body="Two versions from the same job record, with hashtags and your apply link. Switch tone, hide the client's name for confidential roles, then copy and post."
        >
          <AdsMock />
        </Tile>
        <Tile
          span="lg:col-span-2"
          eyebrow="Step 4 · CV screening"
          title="A score you can check"
          body="Every requirement is marked Met, Partial or Missing, with the line from the CV that shows it. Override any score."
        >
          <ScreeningMock />
        </Tile>
        <Tile
          span="md:col-span-2 lg:col-span-4"
          eyebrow="Step 5 · Pipeline"
          title="Drag candidates from Applied to Placed"
          body="One board per job. Open a candidate to see the CV, the screening result, your notes and the full history. On a phone, the board shows one stage at a time."
        >
          <PipelineMock />
        </Tile>
        <Tile
          span="lg:col-span-2"
          eyebrow="Step 7 · Candidate summary"
          title="Interview notes in, one-page profile out"
          body="Capture salary, notice period and availability once. Recruta drafts the summary; you edit and approve it."
        >
          <SummaryMock />
        </Tile>
        <Tile
          span="lg:col-span-2"
          eyebrow="Step 8 · Shortlist pack"
          title="One PDF for the client"
          body="Cover, comparison table, approved summaries and CVs, in your order. Every submission is logged with its date."
        >
          <PackMock />
        </Tile>
        <Tile
          span="md:col-span-2 lg:col-span-2"
          eyebrow="Step 9 · Placement"
          title="The fee, worked out for you"
          body="Track the offer and start date. The invoice comes from the client's fee terms, with payment status and reminders."
        >
          <InvoiceMock />
        </Tile>
        <Tile
          span="md:col-span-2 lg:col-span-6"
          eyebrow="Talent pool"
          title="Every good candidate, findable again"
          body="Tag people your way and search across every job by skill, title, location and salary. When a new role opens, Recruta checks your pool before you post the ad."
        >
          <TalentPoolMock />
        </Tile>
      </ul>
    </section>
  );
}
