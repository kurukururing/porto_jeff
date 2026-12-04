export function Placeholder({ label, ratio = '16/9', compact }: { label: string; ratio?: string; compact?: boolean }) {
  return (
    <div
      style={compact ? undefined : { aspectRatio: ratio }}
      className={`flex w-full items-center justify-center rounded-card border border-dashed border-border font-mono text-label text-muted-foreground${compact ? ' h-40' : ''}`}
    >
      {label}
    </div>
  )
}
