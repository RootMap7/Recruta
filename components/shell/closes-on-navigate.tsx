"use client";

import { useRef, type ReactNode } from "react";

/**
 * A native popover that also closes when one of its links is followed. The shell persists
 * across client navigations, so without this the menu would stay open on the next page.
 */
export function ClosesOnNavigate({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      id={id}
      popover="auto"
      className={className}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) ref.current?.hidePopover();
      }}
    >
      {children}
    </div>
  );
}
