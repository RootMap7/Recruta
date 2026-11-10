import type { ReactNode } from "react";
import { Button } from "../button/button";

/**
 * The empty state's action while the feature behind it isn't built yet.
 * Swap for the real ButtonLink when the step lands.
 */
export function ComingSoonAction({ children, note }: { children: ReactNode; note: string }) {
  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="primary" disabled aria-describedby="coming-soon-note">
        {children}
      </Button>
      <p id="coming-soon-note" className="text-caption text-ink-subtle">
        {note}
      </p>
    </div>
  );
}
