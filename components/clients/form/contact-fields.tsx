"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button/button";
import { Field, Input } from "@/components/ui/field/field";
import type { ClientFormValues } from "@/lib/validation/client";
import { emptyContact } from "@/lib/validation/client-defaults";
import { FormSection } from "@/components/ui/form/form-section";
import { useFieldId } from "@/components/ui/form/id-prefix";

export function ContactFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ClientFormValues>();
  const fid = useFieldId();
  // keyName avoids clashing with the contact's own database id.
  const { fields, append, remove } = useFieldArray({ control, name: "contacts", keyName: "key" });

  return (
    <FormSection title="Contacts" description="Who you send shortlists to and chase for feedback.">
      {fields.length === 0 ? <p className="text-body text-ink-muted">No contacts yet.</p> : null}
      <div className="grid gap-4">
        {fields.map((field, i) => {
          const e = errors.contacts?.[i];
          return (
            <div
              key={field.key}
              role="group"
              aria-labelledby={fid(`contact-${i}-title`)}
              className="grid gap-4 rounded-md border border-line bg-surface-sunken p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id={fid(`contact-${i}-title`)} className="font-display text-heading-3">
                  Contact {i + 1}
                </h3>
                <Button variant="ghost" size="sm" icon={Trash2} onClick={() => remove(i)}>
                  Remove<span className="sr-only"> contact {i + 1}</span>
                </Button>
              </div>
              <input type="hidden" {...register(`contacts.${i}.id`)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={fid(`contact-${i}-name`)} label="Name" error={e?.name?.message}>
                  {(c) => <Input {...c} {...register(`contacts.${i}.name`)} autoComplete="off" />}
                </Field>
                <Field id={fid(`contact-${i}-role`)} label="Role" error={e?.role?.message}>
                  {(c) => <Input {...c} {...register(`contacts.${i}.role`)} placeholder="e.g. Head of People" autoComplete="off" />}
                </Field>
                <Field id={fid(`contact-${i}-email`)} label="Email" error={e?.email?.message}>
                  {(c) => <Input {...c} {...register(`contacts.${i}.email`)} type="email" inputMode="email" autoCapitalize="none" spellCheck={false} autoComplete="off" />}
                </Field>
                <Field id={fid(`contact-${i}-phone`)} label="Phone" error={e?.phone?.message}>
                  {(c) => <Input {...c} {...register(`contacts.${i}.phone`)} type="tel" inputMode="tel" placeholder="0712 345 678" autoComplete="off" />}
                </Field>
              </div>
            </div>
          );
        })}
      </div>
      <div>
        <Button variant="secondary" icon={Plus} onClick={() => append(emptyContact)} disabled={fields.length >= 20}>
          Add contact
        </Button>
      </div>
    </FormSection>
  );
}
