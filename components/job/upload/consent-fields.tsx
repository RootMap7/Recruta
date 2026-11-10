"use client";

import { useId } from "react";
import { Field, Select, Textarea } from "@/components/ui/field/field";
import { CONSENT_METHODS, UPLOAD_SOURCES } from "@/lib/validation/upload-options";

export type ConsentDraft = { source: string; consentMethod: string; consentNote: string };

type Props = {
  value: ConsentDraft;
  onChange: (v: ConsentDraft) => void;
  errors: Partial<Record<keyof ConsentDraft, string>>;
  disabled: boolean;
};

/** Where this batch came from and how the candidates agreed to share their CVs. */
export function ConsentFields({ value, onChange, errors, disabled }: Props) {
  const uid = useId();
  const set = (k: keyof ConsentDraft) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });

  return (
    <fieldset className="grid gap-4" disabled={disabled}>
      <legend className="sr-only">Source and consent</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${uid}-source`} label="Where these CVs came from" error={errors.source}>
          {(c) => (
            <Select {...c} value={value.source} onChange={set("source")}>
              <option value="">Choose</option>
              {Object.entries(UPLOAD_SOURCES).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id={`${uid}-consent`} label="How candidates agreed" hint="Recorded with each candidate (Data Protection Act 2019)" error={errors.consentMethod}>
          {(c) => (
            <Select {...c} value={value.consentMethod} onChange={set("consentMethod")}>
              <option value="">Choose</option>
              {Object.entries(CONSENT_METHODS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field
        id={`${uid}-note`}
        label={value.consentMethod === "other" ? "How consent was obtained" : "Consent note (optional)"}
        error={errors.consentNote}
      >
        {(c) => <Textarea {...c} rows={2} value={value.consentNote} onChange={set("consentNote")} placeholder="e.g. Replied to the job post on 9 Nov asking to be considered" />}
      </Field>
    </fieldset>
  );
}
