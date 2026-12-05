'use client'

import { useRouter } from 'next/navigation'
import { ExternalLink, FileText, Loader2, Upload } from 'lucide-react'
import { useRef, useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'
import { FieldError } from '@/components/admin/EntityForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadMessage, validateUpload } from '@/lib/upload-rules'

type Props = { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; currentUrl?: string | null }

export function CvUpload({ action, currentUrl }: Props) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const f = fd.get('file')
    const check = f instanceof File && f.size ? validateUpload(f, 'cv') : null
    if (!check) return setError('Pilih file PDF')
    if (!check.ok) return setError(uploadMessage('cv', check.error))
    setError(undefined)
    start(async () => {
      const r = await action(null, fd)
      if (r.ok) {
        formRef.current?.reset()
        router.refresh()
      } else setError(r.fieldErrors.file?.[0] ?? r.formError)
    })
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid max-w-xl gap-4">
      {currentUrl ? (
        <a href={currentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-input border border-border bg-background/60 p-3 text-sm transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <span aria-hidden className="grid size-9 place-items-center rounded-pill bg-primary/10 text-brand-text">
            <FileText className="size-4" />
          </span>
          <span className="flex-1 font-medium">CV saat ini</span>
          <ExternalLink className="size-4 text-muted-foreground" aria-hidden />
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">Belum ada CV; tombol unduh di situs disembunyikan.</p>
      )}
      <div className="grid gap-1.5">
        <Label htmlFor="cv-file">File CV (PDF, maks 4 MB)</Label>
        <Input id="cv-file" name="file" type="file" accept="application/pdf" aria-invalid={!!error} aria-describedby={error ? 'cv-file-err' : undefined} />
        {error && <FieldError id="cv-file-err">{error}</FieldError>}
      </div>
      <Button type="submit" variant="outline" disabled={pending} className="justify-self-start">
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
        {pending ? 'Mengunggah…' : 'Unggah CV'}
      </Button>
    </form>
  )
}
