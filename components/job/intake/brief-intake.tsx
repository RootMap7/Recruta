"use client";

import { FileText, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button/button";
import { Field, Textarea } from "@/components/ui/field/field";
import { Icon } from "@/components/ui/icon";

type BriefIntakeProps = {
  pending: boolean;
  error: string | null;
  defaultText: string;
  onDraft: (data: FormData) => void;
  onSkip: () => void;
};

/** Paste or upload the client's job description. The first step of a new job. */
export function BriefIntake({ pending, error, defaultText, onDraft, onSkip }: BriefIntakeProps) {
  const uid = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const clearFile = () => {
    if (fileRef.current) fileRef.current.value = "";
    setFileName(null);
  };

  return (
    <form
      action={onDraft}
      className="grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6"
      aria-busy={pending}
    >
      <div className="grid gap-1">
        <h2 className="font-display text-heading-2">Start from the job description</h2>
        <p className="max-w-measure text-small text-ink-muted">
          Paste the client&apos;s job description or upload it. Recruta drafts the brief and lists what to ask the client.
          You check everything before the job is created.
        </p>
      </div>

      <Field id={`${uid}-text`} label="Job description" hint={fileName ? "The uploaded file is used instead." : undefined}>
        {(c) => (
          <Textarea
            {...c}
            name="text"
            rows={10}
            defaultValue={defaultText}
            disabled={pending || fileName !== null}
            placeholder="Paste the job description here"
          />
        )}
      </Field>

      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={`${uid}-file`}
          className="relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-xs border border-line-strong bg-surface px-4 text-body font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus hover:border-ink pointer-coarse:h-11"
        >
          <Icon icon={FileText} size={16} />
          {fileName ? "Choose another file" : "Upload PDF or DOCX"}
          <input
            ref={fileRef}
            id={`${uid}-file`}
            name="file"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            disabled={pending}
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        {fileName ? (
          <span className="inline-flex min-w-0 items-center gap-1 text-small text-ink">
            <span className="truncate">{fileName}</span>
            <button
              type="button"
              onClick={clearFile}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-muted hover:bg-surface-sunken hover:text-ink"
            >
              <Icon icon={X} size={16} label={`Remove ${fileName}`} />
            </button>
          </span>
        ) : (
          <span className="text-caption text-ink-subtle">Up to 4 MB</span>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}
      {pending ? (
        <p role="status" className="text-small text-blue-ink">
          Reading the job description. This usually takes 20 to 40 seconds.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Drafting the brief…" : "Draft the brief"}
        </Button>
        <Button variant="ghost" onClick={onSkip} disabled={pending}>
          Fill in by hand
        </Button>
      </div>
    </form>
  );
}
