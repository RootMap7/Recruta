"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { AiInsight } from "@/components/ui/ai-insight/ai-insight";
import type { JobAd } from "@/lib/db/queries/ads";
import { AdEditor } from "./ad-editor";
import { AdHistory } from "./ad-history";
import { AdOptionsForm } from "./ad-options";
import { useAdStream } from "./use-ad-stream";

type Props = {
  jobId: string;
  ads: JobAd[];
  hasSalary: boolean;
  confidential: boolean;
};

function Streaming({ heading, text }: { heading: string; text: string }) {
  return (
    <AiInsight heading={heading}>
      {text ? (
        <p className="text-body whitespace-pre-wrap">{text}</p>
      ) : (
        <div className="grid gap-2" aria-hidden="true">
          <div className="h-4 w-11/12 rounded-xs bg-surface/70" />
          <div className="h-4 w-9/12 rounded-xs bg-surface/70" />
          <div className="h-4 w-10/12 rounded-xs bg-surface/70" />
        </div>
      )}
    </AiInsight>
  );
}

export function AdsWorkspace({ jobId, ads, hasSalary, confidential }: Props) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const onSaved = useCallback(() => startRefresh(() => router.refresh()), [router]);
  const { state, start } = useAdStream(jobId, onSaved);

  const current = { linkedin: ads.find((a) => a.isCurrent && a.kind === "linkedin"), social: ads.find((a) => a.isCurrent && a.kind === "social") };
  const history = ads.filter((a) => !a.isCurrent);
  const streaming = state.status === "streaming";
  // Keep showing the streamed text until the saved versions have loaded.
  const showStream = streaming || (state.status === "saved" && refreshing);
  const hasAds = Boolean(current.linkedin && current.social);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start">
      <div className="grid gap-4 lg:sticky lg:top-6">
        <div className="grid gap-1">
          <h2 className="font-display text-heading-2">{hasAds ? "Job ads" : "Write the job ads"}</h2>
          <p className="max-w-measure text-small text-ink-muted">
            A full LinkedIn post and a short post for WhatsApp, X, Facebook and Instagram, written from the brief. Approve each
            one before you copy it out.
          </p>
        </div>
        <AdOptionsForm hasSalary={hasSalary} defaultConfidential={confidential} hasAds={hasAds} pending={streaming || refreshing} onWrite={start} />
        {state.status === "error" ? (
          <p role="alert" className="text-small text-danger">
            {state.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-6">
        <p role="status" className="sr-only">
          {streaming ? "Writing the ads." : refreshing ? "Saving the ads." : ""}
        </p>
        {showStream && (state.status === "streaming" || state.status === "saved") ? (
          <>
            <Streaming heading="LinkedIn post" text={state.linkedin} />
            <Streaming heading="Short social post" text={state.social} />
          </>
        ) : hasAds ? (
          <>
            <AdEditor key={current.linkedin!.id} jobId={jobId} ad={current.linkedin!} />
            <AdEditor key={current.social!.id} jobId={jobId} ad={current.social!} />
          </>
        ) : (
          <div className="grid gap-2 rounded-md border border-dashed border-line-strong p-6 text-body text-ink-muted">
            <p className="font-display text-heading-3 text-ink">No ads yet</p>
            <p className="max-w-measure">Choose a tone and write the ads. They appear here as Recruta writes them, ready for you to edit.</p>
          </div>
        )}
        {history.length > 0 ? <AdHistory ads={history} /> : null}
      </div>
    </div>
  );
}
