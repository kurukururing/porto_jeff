// Instant fallback for every admin page while its per-request data streams in: same header + panel
// rhythm as PageHeader/Panel so the swap does not jump. data-admin-skeleton is used by e2e timing.
const bar = 'animate-pulse rounded-pill bg-muted motion-reduce:animate-none'

export default function Loading() {
  return (
    <div data-admin-skeleton role="status" aria-label="Memuat" className="grid gap-8">
      <div className="flex flex-col gap-3 border-b border-border pb-6">
        <div className={`${bar} h-3 w-32`} />
        <div className={`${bar} h-10 w-56`} />
        <div className={`${bar} h-3 w-full max-w-md`} />
      </div>
      <div className="overflow-hidden rounded-card border border-border bg-card">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 border-b border-border p-4 last:border-0">
            <div className={`${bar} h-11 w-16 shrink-0 rounded-input`} />
            <div className="grid flex-1 gap-2">
              <div className={`${bar} h-3 w-2/5`} />
              <div className={`${bar} h-3 w-1/4`} />
            </div>
            <div className={`${bar} hidden h-9 w-20 sm:block`} />
          </div>
        ))}
      </div>
    </div>
  )
}
