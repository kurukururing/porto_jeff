'use client'

import { useState, useTransition } from 'react'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import { Button } from '@/components/ui/button'

type Props = { read: boolean; action: (read: boolean) => Promise<ProjectResult> }

export function MarkReadButton({ read, action }: Props) {
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await action(!read)
            setError(r.ok ? undefined : r.formError)
          })
        }
      >
        {read ? 'Tandai belum dibaca' : 'Tandai dibaca'}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  )
}
