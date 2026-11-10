"use client";

import { RotateCcw } from "lucide-react";
import { useState, useTransition } from "react";
import { draftBrief, type BriefDraft } from "@/app/(app)/jobs/new/actions";
import { AiInsight } from "@/components/ui/ai-insight/ai-insight";
import { Button } from "@/components/ui/button/button";
import { emptyJob } from "@/lib/validation/job-defaults";
import { JobForm } from "../form/job-form";
import { BriefIntake } from "./brief-intake";

type Props = { clients: { id: string; name: string }[]; clientId: string };

type Step = { kind: "intake" } | { kind: "form"; draft: BriefDraft | null; key: number };

/** New job: paste or upload the description for a Recruta draft, or fill in the brief by hand. */
export function NewJobFlow({ clients, clientId }: Props) {
  const [step, setStep] = useState<Step>({ kind: "intake" });
  const [error, setError] = useState<string | null>(null);
  const [lastText, setLastText] = useState("");
  const [pending, startTransition] = useTransition();

  const onDraft = (data: FormData) => {
    setError(null);
    setLastText(String(data.get("text") ?? ""));
    data.set("clientId", clientId);
    startTransition(async () => {
      const result = await draftBrief(data);
      if (result.ok) setStep({ kind: "form", draft: result.data, key: Date.now() });
      else setError(result.error);
    });
  };

  if (step.kind === "intake") {
    return (
      <BriefIntake
        pending={pending}
        error={error}
        defaultText={lastText}
        onDraft={onDraft}
        onSkip={() => setStep({ kind: "form", draft: null, key: Date.now() })}
      />
    );
  }

  const { draft } = step;
  const questions = draft?.values.questionsForClient.split("\n").filter(Boolean) ?? [];
  return (
    <div className="grid gap-6">
      {draft ? (
        <AiInsight
          source={draft.source}
          actions={
            <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setStep({ kind: "intake" })}>
              Start again
            </Button>
          }
        >
          <p>
            Recruta filled in the brief below from the job description. Check every field, especially the must-haves,
            then create the job. Creating it approves the draft.
          </p>
          {questions.length > 0 ? (
            <div className="grid gap-1">
              <p>Ask the client:</p>
              <ul className="grid list-disc gap-1 pl-5">
                {questions.map((q) => (
                  <li key={q} className="font-medium">
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </AiInsight>
      ) : null}
      <JobForm key={step.key} defaultValues={draft?.values ?? emptyJob(clientId)} clients={clients} cancelHref="/jobs" />
    </div>
  );
}
