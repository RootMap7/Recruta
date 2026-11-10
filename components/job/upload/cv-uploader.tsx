"use client";

import { ArrowRight, Upload } from "lucide-react";
import { useId, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import type { UploadConsent } from "@/lib/validation/upload";
import { CONSENT_METHODS, MAX_FILES_PER_BATCH, UPLOAD_SOURCES } from "@/lib/validation/upload-options";
import { ConsentFields, type ConsentDraft } from "./consent-fields";
import { UploadRow } from "./upload-row";
import { useCvUpload } from "./use-cv-upload";

/** Light checks in the browser; the server validates the same rules with Zod. */
function checkConsent(v: ConsentDraft): { consent?: UploadConsent; errors: Partial<Record<keyof ConsentDraft, string>> } {
  const errors: Partial<Record<keyof ConsentDraft, string>> = {};
  if (!(v.source in UPLOAD_SOURCES)) errors.source = "Choose where these CVs came from";
  if (!(v.consentMethod in CONSENT_METHODS)) errors.consentMethod = "Choose how the candidates agreed to share their CVs";
  if (v.consentMethod === "other" && !v.consentNote.trim()) errors.consentNote = "Say how consent was obtained";
  return Object.keys(errors).length ? { errors } : { consent: v as UploadConsent, errors };
}

export function CvUploader({ jobId }: { jobId: string }) {
  const uid = useId();
  const { items, running, batchError, add, remove, clear, start } = useCvUpload(jobId);
  const [consent, setConsent] = useState<ConsentDraft>({ source: "", consentMethod: "", consentNote: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof ConsentDraft, string>>>({});
  const [dragging, setDragging] = useState(false);

  const pending = items.filter((i) => i.status === "queued" || i.status === "error").length;
  const done = items.filter((i) => i.status === "done");
  const count = (o: string) => done.filter((i) => i.result?.outcome === o).length;
  const failed = items.filter((i) => i.status === "error").length;
  const finished = !running && items.length > 0 && pending === failed && done.length > 0;
  const tooMany = items.length > MAX_FILES_PER_BATCH;

  const pick = (files: FileList | null) => files && add(Array.from(files));
  const submit = () => {
    const { consent: ok, errors } = checkConsent(consent);
    setErrors(errors);
    if (ok) void start(ok);
  };

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6">
        <ConsentFields value={consent} onChange={setConsent} errors={errors} disabled={running} />

        <label
          htmlFor={`${uid}-files`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files);
          }}
          className={cx(
            "grid cursor-pointer justify-items-center gap-2 rounded-md border border-dashed px-4 py-8 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
            dragging ? "border-blue bg-blue-soft" : "border-line-strong bg-surface-sunken hover:border-ink",
          )}
        >
          <Icon icon={Upload} size={24} className="text-ink-muted" />
          <span className="text-body-strong">Choose CVs, or drop them here</span>
          <span className="text-small text-ink-muted">PDF or DOCX, up to 10 MB each, {MAX_FILES_PER_BATCH} at a time</span>
          <input
            id={`${uid}-files`}
            type="file"
            multiple
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            disabled={running}
            onChange={(e) => {
              pick(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {batchError || tooMany ? (
          <p role="alert" className="text-small text-danger">
            {tooMany ? `Remove some files: upload ${MAX_FILES_PER_BATCH} CVs at a time at most.` : batchError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          {finished ? (
            <>
              <ButtonLink href={`/jobs/${jobId}/pipeline`} variant="primary" icon={ArrowRight}>
                Go to pipeline
              </ButtonLink>
              <Button variant="ghost" onClick={clear}>
                Upload more
              </Button>
            </>
          ) : (
            <Button variant="primary" icon={Upload} onClick={submit} disabled={running || pending === 0 || tooMany}>
              {running ? "Uploading…" : pending > 0 ? `Upload ${pending} ${pending === 1 ? "CV" : "CVs"}` : "Upload CVs"}
            </Button>
          )}
        </div>
      </section>

      {items.length > 0 ? (
        <section aria-labelledby={`${uid}-list`} className="grid gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id={`${uid}-list`} className="font-display text-heading-2">
              {items.length} {items.length === 1 ? "CV" : "CVs"}
            </h2>
            <p role="status" className="text-small text-ink-muted tabular-nums">
              {done.length > 0 || failed > 0
                ? [`${count("added")} added`, count("matched") && `${count("matched")} matched`, count("already") && `${count("already")} already here`, failed && `${failed} not added`]
                    .filter(Boolean)
                    .join(" · ")
                : ""}
            </p>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
            {items.map((item) => (
              <UploadRow key={item.id} item={item} onRemove={() => remove(item.id)} disabled={running} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
