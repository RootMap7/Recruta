"use client";

import { Check, Copy } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { saveAd } from "@/app/(app)/jobs/[jobId]/ads/actions";
import { AiInsight } from "@/components/ui/ai-insight/ai-insight";
import { Button } from "@/components/ui/button/button";
import { Textarea } from "@/components/ui/field/field";
import { SOCIAL_MAX } from "@/lib/ai/ad-stream";
import { cx } from "@/lib/cx";
import type { JobAd } from "@/lib/db/queries/ads";

const HEADINGS = { linkedin: "LinkedIn post", social: "Short social post" } as const;

/** One ad: edit it, approve it, then copy it out. Approval is optimistic and rolls back on failure. */
export function AdEditor({ jobId, ad }: { jobId: string; ad: JobAd }) {
  const uid = useId();
  const [content, setContent] = useState(ad.content);
  const [saved, setSaved] = useState(ad.content);
  const [approvedAt, setApprovedAt] = useState<Date | string | null>(ad.approvedAt);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const dirty = content !== saved;
  const over = ad.kind === "social" ? content.length - SOCIAL_MAX : 0;

  const save = (approve: boolean) => {
    setError(null);
    const before = approvedAt;
    if (approve) setApprovedAt(new Date());
    startTransition(async () => {
      const result = await saveAd({ jobId, adId: ad.id, content, approve });
      if (result.ok) {
        setSaved(content);
        setApprovedAt(result.data.approvedAt);
      } else {
        setApprovedAt(before);
        setError(result.error);
      }
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Copying didn't work here. Select the text and copy it yourself.");
    }
  };

  return (
    <AiInsight
      heading={HEADINGS[ad.kind]}
      approvedAt={approvedAt}
      actions={
        <>
          {approvedAt ? (
            <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={copy} disabled={dirty}>
              {copied ? "Copied" : "Copy ad"}
            </Button>
          ) : (
            <Button variant="primary" size="sm" icon={Check} onClick={() => save(true)} disabled={pending || over > 0}>
              Approve
            </Button>
          )}
          {dirty ? (
            <Button variant="secondary" size="sm" onClick={() => save(false)} disabled={pending}>
              Save edits
            </Button>
          ) : null}
          <span aria-live="polite" className="sr-only">
            {copied ? `${HEADINGS[ad.kind]} copied` : ""}
          </span>
        </>
      }
    >
      <label htmlFor={`${uid}-text`} className="sr-only">
        {HEADINGS[ad.kind]} text
      </label>
      <Textarea
        id={`${uid}-text`}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={ad.kind === "linkedin" ? 16 : 6}
        aria-describedby={`${uid}-count`}
        className="bg-surface"
      />
      <p id={`${uid}-count`} className={cx("text-caption tabular-nums", over > 0 ? "font-medium text-warning" : "text-ink-subtle")}>
        {ad.kind === "social"
          ? over > 0
            ? `${content.length} of ${SOCIAL_MAX} characters. Over by ${over}: shorten it to approve.`
            : `${content.length} of ${SOCIAL_MAX} characters`
          : `${content.length} characters`}
        {dirty && approvedAt ? " · Save your edits to copy the new text." : ""}
      </p>
      {error ? (
        <p role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </AiInsight>
  );
}
