"use client";

import { PenLine } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button/button";
import type { AdOptions, AdTone } from "@/lib/ai/generate-ads";

type Props = {
  hasSalary: boolean;
  defaultConfidential: boolean;
  hasAds: boolean;
  pending: boolean;
  onWrite: (options: AdOptions) => void;
};

const TONES: { value: AdTone; label: string; hint: string }[] = [
  { value: "professional", label: "Professional", hint: "Clear and direct, no emoji" },
  { value: "friendly", label: "Friendly", hint: "Warmer, a few emoji" },
];

/** Tone, salary and confidentiality, then write. */
export function AdOptionsForm({ hasSalary, defaultConfidential, hasAds, pending, onWrite }: Props) {
  const uid = useId();
  const [tone, setTone] = useState<AdTone>("professional");
  const [includeSalary, setIncludeSalary] = useState(hasSalary);
  const [confidential, setConfidential] = useState(defaultConfidential);
  const check = "flex min-h-11 cursor-pointer items-start gap-3 py-1";

  return (
    <form
      className="grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        onWrite({ tone, includeSalary: hasSalary && includeSalary, confidential });
      }}
    >
      <fieldset className="grid gap-2">
        <legend className="mb-1.5 text-caption font-medium text-ink-muted">Tone</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {TONES.map((t) => (
            <label
              key={t.value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xs border border-line-strong bg-surface px-3 py-2 has-checked:border-blue has-checked:bg-blue-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <input
                type="radio"
                name={`${uid}-tone`}
                value={t.value}
                checked={tone === t.value}
                onChange={() => setTone(t.value)}
                disabled={pending}
                className="size-4 accent-blue focus-visible:outline-none"
              />
              <span className="grid">
                <span className="text-body-strong">{t.label}</span>
                <span className="text-caption text-ink-muted">{t.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-1">
        <label className={check}>
          <input type="checkbox" checked={hasSalary && includeSalary} disabled={!hasSalary || pending} onChange={(e) => setIncludeSalary(e.target.checked)} className="mt-0.5 size-4 accent-blue" />
          <span className="grid">
            <span className="text-body-strong">Show the salary</span>
            <span className="text-small text-ink-muted">{hasSalary ? "From the brief." : "The brief has no salary, so the ads won't mention pay."}</span>
          </span>
        </label>
        <label className={check}>
          <input type="checkbox" checked={confidential} disabled={pending} onChange={(e) => setConfidential(e.target.checked)} className="mt-0.5 size-4 accent-blue" />
          <span className="grid">
            <span className="text-body-strong">Hide the client&apos;s name</span>
            <span className="text-small text-ink-muted">Describes the company in general terms instead.</span>
          </span>
        </label>
      </div>

      <div>
        <Button type="submit" variant={hasAds ? "secondary" : "primary"} icon={PenLine} disabled={pending}>
          {pending ? "Writing…" : hasAds ? "Write new versions" : "Write ads"}
        </Button>
      </div>
    </form>
  );
}
