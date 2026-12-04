// Pure CSS (see .marquee in globals.css); the duplicate row is hidden from assistive tech.
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-3">
      {items.map((s) => (
        <li key={s} className="whitespace-nowrap rounded-pill border border-border bg-card px-4 py-1 text-sm">
          {s}
        </li>
      ))}
    </ul>
  )
  return (
    <div data-testid="marquee" className="marquee mt-12 overflow-hidden">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
