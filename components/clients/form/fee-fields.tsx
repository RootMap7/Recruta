"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Field, Input, MoneyInput, Select } from "@/components/ui/field/field";
import { CURRENCIES } from "@/lib/money";
import type { ClientFormValues } from "@/lib/validation/client";
import { FormSection } from "@/components/ui/form/form-section";
import { useFieldId } from "@/components/ui/form/id-prefix";

const feeOptions = [
  { value: "percent", label: "Percentage of annual salary" },
  { value: "fixed", label: "Fixed fee" },
] as const;

export function FeeFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ClientFormValues>();
  const fid = useFieldId();
  const feeType = useWatch({ control, name: "feeType" });
  const currency = useWatch({ control, name: "feeCurrency" });

  return (
    <FormSection title="Fee terms" description="Used to work out your fee and the invoice when a candidate is placed.">
      <fieldset className="grid gap-2">
        <legend className="mb-1.5 text-caption font-medium text-ink-muted">Fee type</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {feeOptions.map((o) => (
            <label
              key={o.value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xs border border-line-strong bg-surface px-3 text-body has-checked:border-blue has-checked:bg-blue-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <input type="radio" value={o.value} {...register("feeType")} className="size-4 accent-blue focus-visible:outline-none" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {feeType === "percent" ? (
          <Field id={fid("feePercent")} label="Fee percentage" hint="Of the candidate's annual salary" error={errors.feePercent?.message}>
            {(c) => (
              <div className="flex">
                <Input {...c} {...register("feePercent")} inputMode="decimal" className="rounded-r-none tabular-nums" />
                <span className="grid place-items-center rounded-r-xs border border-l-0 border-line-strong bg-surface-sunken px-3 text-small font-medium text-ink-muted">
                  %
                </span>
              </div>
            )}
          </Field>
        ) : (
          <Field id={fid("feeFixedAmount")} label="Fixed fee" error={errors.feeFixedAmount?.message}>
            {(c) => <MoneyInput {...c} {...register("feeFixedAmount")} currency={currency} placeholder="e.g. 200,000" />}
          </Field>
        )}
        <Field id={fid("feeCurrency")} label="Currency" hint="The currency you invoice this client in">
          {(c) => (
            <Select {...c} {...register("feeCurrency")}>
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id={fid("paymentTermsDays")} label="Payment terms (days)" hint="Invoice due this many days after issue" error={errors.paymentTermsDays?.message}>
          {(c) => <Input {...c} {...register("paymentTermsDays")} inputMode="numeric" className="tabular-nums" />}
        </Field>
        <Field id={fid("guaranteeDays")} label="Guarantee period (days)" hint="Free replacement if the hire leaves within this time" error={errors.guaranteeDays?.message}>
          {(c) => <Input {...c} {...register("guaranteeDays")} inputMode="numeric" className="tabular-nums" />}
        </Field>
      </div>
    </FormSection>
  );
}
