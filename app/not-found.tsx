import { ButtonLink } from "@/components/ui/button/button";

export default function NotFound() {
  return (
    <main className="mx-auto grid w-full max-w-content justify-items-start gap-4 px-4 py-12 md:px-6">
      <h1 className="font-display text-heading-1">Page not found</h1>
      <p className="max-w-measure text-body-lg text-ink-muted">
        The link may be old, or the job or candidate may have been deleted.
      </p>
      <ButtonLink href="/dashboard" variant="primary">
        Go to dashboard
      </ButtonLink>
    </main>
  );
}
