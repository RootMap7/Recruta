"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button/button";
import { Page } from "@/components/ui/page/page";

export default function SignedInError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Page>
      <section role="alert" className="grid justify-items-start gap-4 rounded-lg border border-line bg-surface px-5 py-8 md:px-8">
        <h1 className="font-display text-heading-1">This page didn&apos;t load</h1>
        <p className="max-w-measure text-body-lg text-ink-muted">
          Something went wrong on our side. Nothing you entered was lost. Try again, and if it keeps happening, reload
          the page.
        </p>
        <Button variant="primary" icon={RotateCw} onClick={reset}>
          Try again
        </Button>
      </section>
    </Page>
  );
}
