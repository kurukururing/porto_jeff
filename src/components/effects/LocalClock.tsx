'use client'

import { useEffect, useState } from 'react'

// Server renders only the empty slot + "WIB"; the time fills in after mount (no hydration mismatch).
export function LocalClock({ locale }: { locale: string }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [locale])
  return (
    <p className="font-display text-5xl italic tabular-nums">
      <span data-testid="local-time" className="inline-block min-w-[5ch]">{time}</span> <span className="font-mono text-label not-italic text-brand-text">WIB</span>
    </p>
  )
}
