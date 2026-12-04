'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadMessage, validateUpload } from '@/lib/upload-rules'

type Props = { action: (prev: ProjectResult | null, fd: FormData) => Promise<ProjectResult>; currentUrl?: string | null }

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
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid max-w-xl gap-3">
      {currentUrl && (
        <a href={currentUrl} target="_blank" rel="noreferrer" className="text-sm text-brand-text underline">
          CV saat ini
        </a>
      )}
      <div className="grid gap-1.5">
        <Label htmlFor="cv-file">File CV (PDF, maks 4 MB)</Label>
        <Input id="cv-file" name="file" type="file" accept="application/pdf" aria-invalid={!!error} aria-describedby={error ? 'cv-file-err' : undefined} />
        {error && (
          <p id="cv-file-err" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? 'Mengunggah…' : 'Unggah CV'}
      </Button>
    </form>
  )
}
