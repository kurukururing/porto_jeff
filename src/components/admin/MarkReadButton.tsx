'use client'

import { Mail, MailOpen } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'
import { FieldError } from '@/components/admin/EntityForm'
import { Button } from '@/components/ui/button'

type Props = { read: boolean; action: (read: boolean) => Promise<ActionResult> }

export function MarkReadButton({ read, action }: Props) {
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await action(!read)
            setError(r.ok ? undefined : r.formError)
          })
        }
      >
        {read ? <Mail aria-hidden /> : <MailOpen aria-hidden />}
        {read ? 'Tandai belum dibaca' : 'Tandai dibaca'}
      </Button>
      {error && <FieldError>{error}</FieldError>}
    </>
  )
}
