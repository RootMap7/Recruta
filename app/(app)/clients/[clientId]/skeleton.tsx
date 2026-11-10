/** Shaped like the client page: title row, then fee and contacts beside jobs. */
export function ClientDetailSkeleton() {
  const block = "rounded-md border border-line bg-surface p-5 md:p-6";
  return (
    <div role="status" aria-label="Loading client" className="grid gap-8">
      <div className="grid gap-2" aria-hidden="true">
        <div className="h-8 w-72 max-w-full rounded-xs bg-line" />
        <div className="h-4 w-48 rounded-xs bg-surface-sunken" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" aria-hidden="true">
        <div className="grid gap-6">
          <div className={`${block} h-48`} />
          <div className={`${block} h-40`} />
        </div>
        <div className={`${block} h-56`} />
      </div>
    </div>
  );
}
