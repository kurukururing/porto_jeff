export function Placeholder({ label, ratio = '16/9' }: { label: string; ratio?: string }) {
  return (
    <div
      style={{ aspectRatio: ratio }}
      className="flex w-full items-center justify-center rounded-card border border-dashed border-border font-mono text-label text-muted-foreground"
    >
      {label}
    </div>
  )
}
