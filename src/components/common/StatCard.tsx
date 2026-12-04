import { CountUp } from '@/components/effects/CountUp'

export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div data-testid="stat-card" className="rounded-card border border-border bg-card p-6">
      <p className="font-display text-h2 italic">
        <CountUp value={value} />
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
