"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { FormProvider, useForm, type Path } from "react-hook-form";
import { saveProfile } from "@/app/(app)/profile/actions";
import { Field, Input, Textarea } from "@/components/ui/field/field";
import { FormActions } from "@/components/ui/form/form-actions";
import { FormSection } from "@/components/ui/form/form-section";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { useHydrated } from "@/components/ui/form/use-hydrated";
import { lazyZodResolver } from "@/lib/forms/zod-resolver";
import type { ProfileFormValues, ProfileInput } from "@/lib/validation/profile";

type FieldSpec = {
  name: Exclude<Path<ProfileFormValues>, "vatRegistered">;
  label: string;
  hint?: string;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "email" | "tel" | "numeric" | "url";
  autoComplete?: string;
  wide?: boolean;
  multiline?: boolean;
};

const SECTIONS: { title: string; description: string; fields: FieldSpec[] }[] = [
  {
    title: "You",
    description: "How you appear in Recruta, and on candidate summaries and shortlist packs.",
    fields: [
      { name: "fullName", label: "Full name", autoComplete: "name" },
      { name: "username", label: "Username", hint: "Your short handle, e.g. kevin.ngaru", autoComplete: "username" },
      { name: "jobTitle", label: "Job title", placeholder: "e.g. Recruitment consultant", autoComplete: "organization-title" },
      { name: "email", label: "Email for clients and candidates", type: "email", inputMode: "email", autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", inputMode: "tel", placeholder: "0712 345 678", autoComplete: "tel" },
      { name: "website", label: "Website", inputMode: "url", placeholder: "e.g. recruta.co.ke", autoComplete: "url" },
    ],
  },
  {
    title: "Business",
    description: "Printed on your invoices.",
    fields: [
      { name: "tradingName", label: "Trading name", hint: "Your business name, or your own name if you trade under it", wide: true, autoComplete: "organization" },
      { name: "kraPin", label: "KRA PIN", placeholder: "A012345678Z" },
      { name: "postalAddress", label: "P.O. Box", placeholder: "e.g. P.O. Box 12345-00100, Nairobi" },
      { name: "physicalAddress", label: "Physical address", wide: true, multiline: true, placeholder: "Building, street, town" },
    ],
  },
  {
    title: "How clients pay you",
    description: "Shown on invoices. Fill in M-Pesa, bank details, or both.",
    fields: [
      { name: "mpesaPaybill", label: "M-Pesa Paybill number", inputMode: "numeric" },
      { name: "mpesaAccountRef", label: "Paybill account to enter", hint: "e.g. the client's name or the invoice number" },
      { name: "mpesaTill", label: "M-Pesa Till number (Buy Goods)", inputMode: "numeric" },
      { name: "bankName", label: "Bank" },
      { name: "bankBranch", label: "Branch" },
      { name: "bankAccountName", label: "Account name" },
      { name: "bankAccountNumber", label: "Account number", inputMode: "numeric" },
      { name: "bankSwift", label: "SWIFT code", hint: "For clients who pay in USD", placeholder: "e.g. KCBLKENX" },
    ],
  },
  {
    title: "Invoice numbers",
    description: "Invoices are numbered like INV-2026-001. Continue from your current sequence if you have one.",
    fields: [
      { name: "invoicePrefix", label: "Prefix", placeholder: "INV" },
      { name: "nextInvoiceNumber", label: "Next invoice number", inputMode: "numeric" },
    ],
  },
];

function ProfileFields({ defaultValues }: { defaultValues: ProfileFormValues }) {
  const uid = useId();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm<ProfileFormValues, unknown, ProfileInput>({
    defaultValues,
    resolver: lazyZodResolver(() => import("@/lib/validation/profile").then((m) => m.profileSchema)),
    mode: "onTouched",
    shouldFocusError: true,
  });
  const { register, formState: { errors } } = form;

  const onSubmit = form.handleSubmit(() => {
    setFormError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await saveProfile(form.getValues());
      if (result.ok) {
        form.reset(form.getValues());
        setSaved(true);
        router.refresh();
        return;
      }
      setFormError(result.error);
      const fieldErrors = Object.entries(result.fieldErrors ?? {});
      for (const [path, message] of fieldErrors) form.setError(path as Path<ProfileFormValues>, { message });
      if (fieldErrors[0]) form.setFocus(fieldErrors[0][0] as Path<ProfileFormValues>);
    });
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="grid gap-6">
        {SECTIONS.map((section) => (
          <FormSection key={section.title} title={section.title} description={section.description}>
            <div className="grid gap-4 sm:grid-cols-2">
              {section.fields.map((f) => {
                const id = `${uid}-${f.name}`;
                return (
                  <Field key={f.name} id={id} label={f.label} hint={f.hint} error={errors[f.name]?.message} className={f.wide ? "sm:col-span-2" : undefined}>
                    {(c) =>
                      f.multiline ? (
                        <Textarea {...c} {...register(f.name)} rows={2} placeholder={f.placeholder} autoComplete={f.autoComplete} />
                      ) : (
                        <Input {...c} {...register(f.name)} type={f.type ?? "text"} inputMode={f.inputMode} placeholder={f.placeholder} autoComplete={f.autoComplete} />
                      )
                    }
                  </Field>
                );
              })}
            </div>
            {section.title === "Business" ? (
              <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                <input type="checkbox" {...register("vatRegistered")} className="mt-0.5 size-4 shrink-0 accent-blue" />
                <span className="grid gap-0.5">
                  <span className="text-body-strong">I&apos;m registered for VAT</span>
                  <span className="text-small text-ink-muted">Invoices then add 16% VAT and show your KRA PIN.</span>
                </span>
              </label>
            ) : null}
          </FormSection>
        ))}
        {saved ? (
          <p role="status" className="text-small font-medium text-mint-ink">
            Profile saved.
          </p>
        ) : null}
        <FormActions submitLabel="Save profile" pendingLabel="Saving…" pending={pending} cancelHref="/profile" error={formError} />
      </form>
    </FormProvider>
  );
}

/** Shows the skeleton until the form can take input, so nothing typed early is lost. */
export function ProfileForm(props: { defaultValues: ProfileFormValues }) {
  return useHydrated() ? <ProfileFields {...props} /> : <FormSkeleton />;
}
