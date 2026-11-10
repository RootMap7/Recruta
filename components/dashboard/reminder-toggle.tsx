"use client";

import { useOptimistic, useTransition } from "react";
import { setReminderDone } from "@/app/(app)/dashboard/actions";

/** Tick a reminder off. Optimistic: it changes at once and rolls back if saving fails. */
export function ReminderToggle({ id, done, title }: { id: string; done: boolean; title: string }) {
  const [optimistic, setOptimistic] = useOptimistic(done);
  const [, startTransition] = useTransition();
  return (
    <label className="inline-flex size-10 cursor-pointer items-center justify-center pointer-coarse:size-11">
      <input
        type="checkbox"
        checked={optimistic}
        onChange={(e) => {
          const next = e.target.checked;
          startTransition(async () => {
            setOptimistic(next);
            await setReminderDone(id, next);
          });
        }}
        className="size-4 cursor-pointer accent-blue"
        aria-label={`${title}: done`}
      />
    </label>
  );
}
