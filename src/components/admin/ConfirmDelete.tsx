'use client'

import { useState, useTransition } from 'react'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

type Props = { title: string; action: () => Promise<ProjectResult>; noun?: string; detail?: string }

export function ConfirmDelete({ title, action, noun = 'project', detail = 'beserta studi kasus dan gambarnya' }: Props) {
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" aria-label={`Hapus ${title}`}>
          Hapus
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {noun}?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” akan dihapus permanen {detail}.
          </AlertDialogDescription>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={(e) => {
              e.preventDefault() // keep the dialog open until we know it worked
              start(async () => {
                const r = await action()
                if (!r.ok) setError(r.formError)
              })
            }}
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
