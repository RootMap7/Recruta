"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";
import { createEvent } from "@/app/(app)/dashboard/actions";
import { Field, Input, Select, Textarea } from "@/components/ui/field/field";
import { FormActions } from "@/components/ui/form/form-actions";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { useHydrated } from "@/components/ui/form/use-hydrated";
import { lazyZodResolver } from "@/lib/forms/zod-resolver";
import type { InterviewCandidate } from "@/lib/db/queries/schedule";
import type { EventFormValues, EventInput } from "@/lib/validation/event";
import { CandidatePicker } from "./candidate-picker";

const KINDS = [
  { value: "interview", label: "Interview" },
  { value: "client_call", label: "Client call" },
  { value: "follow_up", label: "Follow-up" },
  { value: "other", label: "Something else" },
] as const;

type Props = { date: string; candidates: InterviewCandidate[] };

function EventFields({ date, candidates }: Props) {
  const uid = useId();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<EventFormValues, unknown, EventInput>({
    defaultValues: { kind: candidates.length ? "interview" : "client_call", title: "", date, time: "10:00", applicationId: "", interviewType: "video", notes: "" },
    resolver: lazyZodResolver(() => import("@/lib/validation/event").then((m) => m.eventSchema)),
    mode: "onTouched",
  });
  const { register, formState: { errors } } = form;
  const kind = useWatch({ control: form.control, name: "kind" });
  const [picked, setPicked] = useState<InterviewCandidate | null>(null);
  const fid = (n: string) => `${uid}-${n}`;

  const onSubmit = form.handleSubmit(() => {
    setFormError(null);
    startTransition(async () => {
      const result = await createEvent(form.getValues());
      if (result.ok) {
        const day = result.data.day;
        form.reset();
        router.push(`/dashboard?month=${day.slice(0, 7)}&day=${day}`);
        return;
      }
      setFormError(result.error);
      for (const [path, message] of Object.entries(result.fieldErrors ?? {})) form.setError(path as Path<EventFormValues>, { message });
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <section className="grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6">
        <fieldset className="grid gap-2">
          <legend className="mb-1.5 text-caption font-medium text-ink-muted">What is it</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {KINDS.map((k) => (
              <label
                key={k.value}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xs border border-line-strong bg-surface px-3 text-body has-checked:border-blue has-checked:bg-blue-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
              >
                <input type="radio" value={k.value} {...register("kind")} className="size-4 accent-blue focus-visible:outline-none" />
                {k.label}
              </label>
            ))}
          </div>
        </fieldset>

        {kind === "interview" ? (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Field id={fid("applicationId")} label="Candidate" error={errors.applicationId?.message} hint={candidates.length ? undefined : "No candidates on open jobs yet."}>
              {(c) => (
                <CandidatePicker
                  id={c.id}
                  describedBy={c["aria-describedby"]}
                  invalid={c["aria-invalid"]}
                  initial={candidates}
                  value={picked}
                  onChange={(next) => {
                    setPicked(next);
                    form.setValue("applicationId", next?.applicationId ?? "", { shouldValidate: form.formState.isSubmitted });
                  }}
                />
              )}
            </Field>
            <Field id={fid("interviewType")} label="How">
              {(c) => (
                <Select {...c} {...register("interviewType")}>
                  <option value="video">Video</option>
                  <option value="phone">Phone</option>
                  <option value="in_person">In person</option>
                </Select>
              )}
            </Field>
          </div>
        ) : (
          <Field id={fid("title")} label="Title" error={errors.title?.message}>
            {(c) => <Input {...c} {...register("title")} placeholder="e.g. Call Amina about the shortlist" />}
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field id={fid("date")} label="Date" error={errors.date?.message}>
            {(c) => <Input {...c} {...register("date")} type="date" />}
          </Field>
          <Field id={fid("time")} label="Time" hint="Nairobi time" error={errors.time?.message}>
            {(c) => <Input {...c} {...register("time")} type="time" step={300} />}
          </Field>
        </div>
        <Field id={fid("notes")} label="Notes (optional)" error={errors.notes?.message}>
          {(c) => <Textarea {...c} {...register("notes")} rows={3} placeholder={kind === "interview" ? "Video link, who else joins, what to probe" : "Anything to remember"} />}
        </Field>
      </section>
      <FormActions submitLabel="Add to schedule" pendingLabel="Saving…" pending={pending} cancelHref={`/dashboard?month=${date.slice(0, 7)}&day=${date}`} error={formError} />
    </form>
  );
}

/** Shows the skeleton until the form can take input, so nothing typed early is lost. */
export function EventForm(props: Props) {
  return useHydrated() ? <EventFields {...props} /> : <FormSkeleton />;
}
