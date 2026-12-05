/** Pulsing "available" dot; the ping only runs for fine pointers without reduced motion. */
export function StatusDot() {
  return (
    <span className="relative flex size-3 shrink-0">
      <span aria-hidden className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:pointer-fine:animate-ping" />
      <span aria-hidden className="relative inline-flex size-3 rounded-full bg-primary" />
    </span>
  )
}
