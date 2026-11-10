import type { Metadata } from "next";
import { Buttons, Fields, MatchScores, NavItems, StageChips, Tabs, Tags } from "./_components/component-demos";
import { Colours, SpaceAndShape, Type } from "./_components/foundations";

export const metadata: Metadata = { title: "Design system" };

const FIGMA_URL = "https://www.figma.com/design/aRK6WwAdDcez832YKQ8Gbr/Recruta";

const contents = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["space", "Spacing"],
  ["button", "Button"],
  ["field", "Field"],
  ["tag", "Tag"],
  ["stage", "Stage chip"],
  ["score", "Match score"],
  ["tabs", "Tabs"],
  ["nav", "Nav item"],
] as const;

export default function DesignPage() {
  return (
    <div className="mx-auto w-full max-w-content px-4 py-12 md:px-6">
      <header className="grid gap-2">
        <p className="text-eyebrow text-blue-ink">Design system · v1</p>
        <h1 className="font-display text-heading-1">Recruta components</h1>
        <p className="max-w-measure text-body-lg text-ink-muted">
          Every token and primitive as built in code, to check against the{" "}
          <a href={FIGMA_URL} className="text-blue-ink underline underline-offset-2 hover:text-blue-strong" target="_blank" rel="noreferrer">
            Figma library
          </a>
          .
        </p>
        <nav aria-label="On this page" className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {contents.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="py-2.5 text-small text-ink-muted underline-offset-2 hover:text-ink hover:underline">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-8 grid gap-12">
        <Colours />
        <Type />
        <SpaceAndShape />
        <Buttons />
        <Fields />
        <Tags />
        <StageChips />
        <MatchScores />
        <Tabs />
        <NavItems />
      </div>
    </div>
  );
}
