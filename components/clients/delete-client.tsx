"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteClient } from "@/app/(app)/clients/actions";
import { Button } from "@/components/ui/button/button";

type Props = { clientId: string; companyName: string; jobCount: number };

/** Delete with an in-place confirmation, never a browser confirm() dialog. */
export function DeleteClient({ clientId, companyName, jobCount }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const confirmRef = useRef<HTMLButtonElement>(null);

  if (jobCount > 0) {
    return (
      <p className="text-small text-ink-subtle">
        Clients with jobs can&apos;t be deleted, so their history and fees stay on record.
      </p>
    );
  }

  return (
    <section aria-labelledby="delete-title" className="grid gap-3 rounded-md border border-line bg-surface p-5 md:p-6">
      <h2 id="delete-title" className="font-display text-heading-3">Delete client</h2>
      {confirming ? (
        <>
          <p className="text-body text-ink">
            Delete {companyName} and its contacts? This can&apos;t be undone.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              ref={confirmRef}
              variant="danger"
              icon={Trash2}
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteClient(clientId);
                  if (result.ok) router.push("/clients");
                  else setError(result.error);
                })
              }
            >
              {pending ? "Deleting…" : "Delete client"}
            </Button>
            <Button variant="ghost" onClick={() => { setConfirming(false); setError(null); }} disabled={pending}>
              Keep client
            </Button>
          </div>
          {error ? <p role="alert" className="text-small text-danger">{error}</p> : null}
        </>
      ) : (
        <div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setConfirming(true);
              requestAnimationFrame(() => confirmRef.current?.focus());
            }}
          >
            Delete client
          </Button>
        </div>
      )}
    </section>
  );
}
