/** Shaped like the client form's sections, so the page doesn't jump when the form appears. */
export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading form" className="grid gap-6">
      {[44, 72, 64, 40].map((h, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="rounded-md border border-line bg-surface"
          style={{ height: `calc(var(--space-1) * ${h})` }}
        />
      ))}
    </div>
  );
}
