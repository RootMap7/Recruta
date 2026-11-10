"use client";

import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { Field, Input, Select } from "@/components/ui/field/field";
import { FormSection } from "@/components/ui/form/form-section";
import { useFieldId } from "@/components/ui/form/id-prefix";
import { JOB_STATUS_LABELS, WORK_MODE_LABELS } from "@/lib/labels";
import type { JobFormValues } from "@/lib/validation/job";

const EMPLOYMENT_TYPES = ["Full-time, permanent", "Fixed-term contract", "Part-time", "Consultancy", "Internship"];

export function RoleFields({ clients }: { clients: { id: string; name: string }[] }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const fid = useFieldId();

  return (
    <FormSection title="Role">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={fid("clientId")}
          label="Client"
          error={errors.clientId?.message}
          hint={clients.length === 0 ? undefined : "Who you're hiring for"}
          className="sm:col-span-2"
        >
          {(c) =>
            clients.length === 0 ? (
              <p id={c.id} className="text-body text-ink-muted">
                Add a client first.{" "}
                <Link href="/clients/new" className="text-link underline underline-offset-2">
                  New client
                </Link>
              </p>
            ) : (
              <Select {...c} {...register("clientId")}>
                <option value="">Choose a client</option>
                {clients.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name}
                  </option>
                ))}
              </Select>
            )
          }
        </Field>
        <Field id={fid("title")} label="Job title" error={errors.title?.message} className="sm:col-span-2">
          {(c) => <Input {...c} {...register("title")} placeholder="e.g. Finance Manager" />}
        </Field>
        <Field id={fid("location")} label="Location" error={errors.location?.message}>
          {(c) => <Input {...c} {...register("location")} placeholder="e.g. Nairobi" />}
        </Field>
        <Field id={fid("workMode")} label="Work mode" error={errors.workMode?.message}>
          {(c) => (
            <Select {...c} {...register("workMode")}>
              <option value="">Not stated</option>
              {Object.entries(WORK_MODE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id={fid("employmentType")} label="Employment type" error={errors.employmentType?.message}>
          {(c) => (
            <>
              <Input {...c} {...register("employmentType")} list={fid("employment-types")} placeholder="e.g. Full-time, permanent" />
              <datalist id={fid("employment-types")}>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field id={fid("status")} label="Status" hint="Only open jobs take applications">
          {(c) => (
            <Select {...c} {...register("status")}>
              {Object.entries(JOB_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xs py-1">
        <input type="checkbox" {...register("confidential")} className="mt-0.5 size-4 shrink-0 accent-blue" />
        <span className="grid gap-0.5">
          <span className="text-body-strong">Confidential search</span>
          <span className="text-small text-ink-muted">Ads and packs hide the client&apos;s name and use a general description instead.</span>
        </span>
      </label>
    </FormSection>
  );
}
