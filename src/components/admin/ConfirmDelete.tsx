'use client'

import { Loader2, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

type Props = { title: string; action: () => Promise<ActionResult>; noun?: string; detail?: string }

export function ConfirmDelete({ title, action, noun = 'project', detail = 'beserta studi kasus dan gambarnya' }: Props) {
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${title}`} title="Hapus" className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
          <Trash2 aria-hidden />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-pill bg-destructive/10 text-destructive">
            <Trash2 className="size-5" aria-hidden />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-2xl italic">Hapus {noun}?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” akan dihapus permanen {detail}. Tindakan ini tidak bisa dibatalkan.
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
            className="bg-destructive text-white hover:bg-destructive/85"
            onClick={(e) => {
              e.preventDefault() // keep the dialog open until we know it worked
              start(async () => {
                const r = await action()
                if (!r.ok) setError(r.formError)
              })
            }}
          >
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
