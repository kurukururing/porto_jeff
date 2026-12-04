// Pure CSS (see .marquee in globals.css); skills are already exposed as text by the Skills groups, so both rows are aria-hidden.
export function Marquee({ items }: { items: string[] }) {
  const row = (k: string) => (
    <ul key={k} aria-hidden className="flex shrink-0 gap-3 pr-3">
      {items.map((s, i) => (
        <li key={`${s}-${i}`} className="whitespace-nowrap rounded-pill border border-border bg-card px-4 py-1 text-sm">
          {s}
        </li>
      ))}
    </ul>
  )
  return (
    <div data-testid="marquee" className="marquee mt-12 overflow-hidden">
      <div className="marquee-track flex w-max">
        {row('a')}
        {row('b')}
      </div>
    </div>
  )
}
