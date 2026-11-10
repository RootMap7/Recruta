"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { FormProvider, useForm, type Path } from "react-hook-form";
import { saveClient } from "@/app/(app)/clients/actions";
import { Field, Input, Textarea } from "@/components/ui/field/field";
import { lazyZodResolver } from "@/lib/forms/zod-resolver";
import type { ClientFormValues, ClientInput } from "@/lib/validation/client";
import { ContactFields } from "./contact-fields";
import { FeeFields } from "./fee-fields";
import { FormActions } from "@/components/ui/form/form-actions";
import { FormSection } from "@/components/ui/form/form-section";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { IdPrefixContext } from "@/components/ui/form/id-prefix";
import { useHydrated } from "@/components/ui/form/use-hydrated";

type ClientFormProps = {
  defaultValues: ClientFormValues;
  /** Set when editing an existing client. */
  clientId?: string;
  cancelHref: string;
};

function ClientFormFields({ defaultValues, clientId, cancelHref }: ClientFormProps) {
  const router = useRouter();
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ClientFormValues, unknown, ClientInput>({
    defaultValues,
    resolver: lazyZodResolver(() => import("@/lib/validation/client").then((m) => m.clientSchema)),
    mode: "onTouched",
    shouldFocusError: true,
  });
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    setFocus,
    formState: { errors },
  } = form;

  // Validate in the browser first, then send the raw values: the server parses them again.
  const onSubmit = handleSubmit(() => {
    setFormError(null);
    startTransition(async () => {
      const result = await saveClient(getValues(), clientId);
      if (result.ok) {
        // Clear the draft: this page stays in the DOM after navigating away.
        form.reset(clientId ? getValues() : defaultValues);
        router.push(`/clients/${result.data.id}`);
        return;
      }
      setFormError(result.error);
      const fieldErrors = Object.entries(result.fieldErrors ?? {});
      for (const [path, message] of fieldErrors) setError(path as Path<ClientFormValues>, { message });
      if (fieldErrors[0]) setFocus(fieldErrors[0][0] as Path<ClientFormValues>);
    });
  });

  return (
    <IdPrefixContext value={uid}>
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="grid gap-6">
        <FormSection title="Company">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={fid("companyName")} label="Company name" error={errors.companyName?.message} className="sm:col-span-2">
              {(c) => <Input {...c} {...register("companyName")} autoComplete="organization" />}
            </Field>
            <Field id={fid("industry")} label="Industry" error={errors.industry?.message}>
              {(c) => <Input {...c} {...register("industry")} placeholder="e.g. FMCG distribution" />}
            </Field>
            <Field id={fid("location")} label="Location" error={errors.location?.message}>
              {(c) => <Input {...c} {...register("location")} placeholder="e.g. Nairobi" />}
            </Field>
          </div>
        </FormSection>

        <FeeFields />
        <ContactFields />

        <FormSection title="Notes">
          <Field id={fid("notes")} label="Notes" hint="Only you see these." error={errors.notes?.message}>
            {(c) => <Textarea {...c} {...register("notes")} placeholder="How they like shortlists, who signs off, anything to remember" />}
          </Field>
        </FormSection>

        <FormActions
          submitLabel={clientId ? "Save changes" : "Add client"}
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
export function ClientForm(props: ClientFormProps) {
  return useHydrated() ? <ClientFormFields {...props} /> : <FormSkeleton />;
}
