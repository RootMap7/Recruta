import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/button/button";

type FormActionsProps = {
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  cancelHref: string;
  error: string | null;
};

/** Save and Cancel. Sticky on phones so the action stays in reach, just above the bottom bar. */
export function FormActions({ submitLabel, pendingLabel, pending, cancelHref, error }: FormActionsProps) {
  return (
    <div className="sticky bottom-[calc(var(--space-16)-var(--space-2)+1px+env(safe-area-inset-bottom))] z-[5] -mx-4 grid gap-2 border-t border-line bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
      {error ? (
        <p role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
        <Link href={cancelHref} className={buttonClasses({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </div>
  );
}
