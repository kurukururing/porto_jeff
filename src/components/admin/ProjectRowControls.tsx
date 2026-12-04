'use client'

import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState, useTransition } from 'react'
import { reorderProjects, setFeatured } from '@/app/admin/(dash)/projects/actions'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

type Props = { id: string; title: string; featured: boolean; ids: string[]; canUp: boolean; canDown: boolean }

export function ProjectRowControls({ id, title, featured, ids, canUp, canDown }: Props) {
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  const run = (fn: () => ReturnType<typeof setFeatured>) =>
    start(async () => {
      const r = await fn()
      setError(r.ok ? undefined : r.formError)
    })
  const move = (dir: -1 | 1) => {
    const i = ids.indexOf(id)
    const next = [...ids]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    run(() => reorderProjects(next))
  }
  return (
    <div className="flex items-center gap-2">
      <Switch checked={featured} disabled={pending} onCheckedChange={(v) => run(() => setFeatured(id, v))} aria-label={`Featured ${title}`} />
      <Button variant="ghost" size="icon-sm" disabled={pending || !canUp} onClick={() => move(-1)} aria-label={`Naikkan ${title}`}>
        <ArrowUp />
      </Button>
      <Button variant="ghost" size="icon-sm" disabled={pending || !canDown} onClick={() => move(1)} aria-label={`Turunkan ${title}`}>
        <ArrowDown />
      </Button>
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </div>
  )
}
