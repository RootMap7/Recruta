"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { FormProvider, useForm, type Path } from "react-hook-form";
import { saveJob } from "@/app/(app)/jobs/actions";
import { FormActions } from "@/components/ui/form/form-actions";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { IdPrefixContext } from "@/components/ui/form/id-prefix";
import { useHydrated } from "@/components/ui/form/use-hydrated";
import { lazyZodResolver } from "@/lib/forms/zod-resolver";
import type { JobFormValues, JobInput } from "@/lib/validation/job";
import { PayFields } from "./pay-fields";
import { RequirementFields } from "./requirement-fields";
import { RoleFields } from "./role-fields";

type JobFormProps = {
  defaultValues: JobFormValues;
  clients: { id: string; name: string }[];
  /** Set when editing an existing job. */
  jobId?: string;
  cancelHref: string;
};

function JobFormFields({ defaultValues, clients, jobId, cancelHref }: JobFormProps) {
  const router = useRouter();
  const uid = useId();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<JobFormValues, unknown, JobInput>({
    defaultValues,
    resolver: lazyZodResolver(() => import("@/lib/validation/job").then((m) => m.jobSchema)),
    mode: "onTouched",
    shouldFocusError: true,
  });

  // Validate in the browser first, then send the raw values: the server parses them again.
  const onSubmit = form.handleSubmit(() => {
    setFormError(null);
    startTransition(async () => {
      const result = await saveJob(form.getValues(), jobId);
      if (result.ok) {
        // Clear the draft: this page stays in the DOM after navigating away.
        form.reset(jobId ? form.getValues() : defaultValues);
        router.push(jobId ? `/jobs/${result.data.id}/brief` : `/jobs/${result.data.id}/pipeline`);
        return;
      }
      setFormError(result.error);
      const fieldErrors = Object.entries(result.fieldErrors ?? {});
      for (const [path, message] of fieldErrors) form.setError(path as Path<JobFormValues>, { message });
      if (fieldErrors[0]) form.setFocus(fieldErrors[0][0] as Path<JobFormValues>);
    });
  });

  return (
    <IdPrefixContext value={uid}>
      <FormProvider {...form}>
        <form onSubmit={onSubmit} noValidate className="grid gap-6">
          <RoleFields clients={clients} />
          <PayFields />
          <RequirementFields />
          <FormActions
            submitLabel={jobId ? "Save brief" : "Create job"}
            pendingLabel="Saving…"
            pending={pending}
            cancelHref={cancelHref}
            error={formError}
          />
        </form>
      </FormProvider>
    </IdPrefixContext>
  );
}

/** Shows the skeleton until the form can take input, so nothing typed early is lost. */
export function JobForm(props: JobFormProps) {
  return useHydrated() ? <JobFormFields {...props} /> : <FormSkeleton />;
}
