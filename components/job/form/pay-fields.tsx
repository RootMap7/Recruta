"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Field, Input, MoneyInput, Select } from "@/components/ui/field/field";
import { FormSection } from "@/components/ui/form/form-section";
import { useFieldId } from "@/components/ui/form/id-prefix";
import { CURRENCIES } from "@/lib/money";
import type { JobFormValues } from "@/lib/validation/job";

export function PayFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const fid = useFieldId();
  const currency = useWatch({ control, name: "salaryCurrency" });

  return (
    <FormSection title="Pay and timing" description="Leave salary blank if the client hasn't said. Recruta never guesses it.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={fid("salaryMin")} label="Salary from" error={errors.salaryMin?.message}>
          {(c) => <MoneyInput {...c} {...register("salaryMin")} currency={currency} placeholder="e.g. 350,000" />}
        </Field>
        <Field id={fid("salaryMax")} label="Salary to" error={errors.salaryMax?.message}>
          {(c) => <MoneyInput {...c} {...register("salaryMax")} currency={currency} placeholder="e.g. 450,000" />}
        </Field>
        <Field id={fid("salaryCurrency")} label="Salary currency">
          {(c) => (
            <Select {...c} {...register("salaryCurrency")}>
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id={fid("salaryPeriod")} label="Salary is quoted" hint="Fees are worked out on annual pay">
          {(c) => (
            <Select {...c} {...register("salaryPeriod")}>
              <option value="monthly">Per month</option>
              <option value="annual">Per year</option>
            </Select>
          )}
        </Field>
        <Field id={fid("minYears")} label="Minimum years of experience" error={errors.minYears?.message}>
          {(c) => <Input {...c} {...register("minYears")} inputMode="numeric" className="tabular-nums" />}
        </Field>
        <Field id={fid("startDate")} label="Start date" hint="As the client put it, e.g. Within two months" error={errors.startDate?.message}>
          {(c) => <Input {...c} {...register("startDate")} />}
        </Field>
        <Field id={fid("deadline")} label="Application deadline" error={errors.deadline?.message}>
          {(c) => <Input {...c} {...register("deadline")} type="date" />}
        </Field>
      </div>
    </FormSection>
  );
}
