import { CountUp } from '@/components/effects/CountUp'

export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div data-testid="stat-card" className="glass p-6">
      {/* w-fit: the particle digits fit this box, so it must hug the DOM digits */}
      <p data-anchor="text" data-text={value} className="w-fit font-display text-h2 italic">
        <CountUp value={value} />
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
