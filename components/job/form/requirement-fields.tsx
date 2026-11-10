"use client";

import { useFormContext } from "react-hook-form";
import { Field, Textarea } from "@/components/ui/field/field";
import { FormSection } from "@/components/ui/form/form-section";
import { useFieldId } from "@/components/ui/form/id-prefix";
import type { JobFormValues } from "@/lib/validation/job";

const LISTS = [
  { name: "mustHaves", label: "Must-haves", hint: "Screening treats these as knockouts. One per line.", rows: 5 },
  { name: "niceToHaves", label: "Nice-to-haves", hint: "One per line.", rows: 3 },
  { name: "qualifications", label: "Qualifications and certifications", hint: "One per line, e.g. CPA-K.", rows: 3 },
  { name: "responsibilities", label: "Responsibilities", hint: "One per line.", rows: 5 },
  { name: "benefits", label: "Benefits", hint: "One per line.", rows: 3 },
  { name: "questionsForClient", label: "Questions for the client", hint: "What to confirm with the client. One per line.", rows: 3 },
] as const;

export function RequirementFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const fid = useFieldId();

  return (
    <FormSection title="Requirements" description="Must-haves come first in screening and in the ad.">
      {LISTS.map((l) => (
        <Field key={l.name} id={fid(l.name)} label={l.label} hint={l.hint} error={errors[l.name]?.message}>
          {(c) => <Textarea {...c} {...register(l.name)} rows={l.rows} />}
        </Field>
      ))}
    </FormSection>
  );
}
