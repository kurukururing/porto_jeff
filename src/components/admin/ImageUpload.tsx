'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadMessage, validateUpload } from '@/lib/upload-rules'

type Props = { label: string; action: (prev: ProjectResult | null, fd: FormData) => Promise<ProjectResult>; currentUrl?: string | null; currentAlt?: string | null }

export function ImageUpload({ label, action, currentUrl, currentAlt }: Props) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [preview, setPreview] = useState<string>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const id = label.toLowerCase().replace(/\W+/g, '-')

  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview])

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    const check = f && validateUpload(f, 'image')
    setErrors(check && !check.ok ? { file: uploadMessage('image', check.error) } : {})
    setPreview(f && check?.ok ? URL.createObjectURL(f) : undefined)
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const f = fd.get('file')
    const alt = String(fd.get('alt') ?? '').trim()
    const next: Record<string, string> = {}
    if (!(f instanceof File) || !f.size) next.file = 'Pilih gambar'
    else {
      const check = validateUpload(f, 'image')
      if (!check.ok) next.file = uploadMessage('image', check.error)
    }
    if (!alt) next.alt = 'Teks alt wajib diisi'
    setErrors(next)
    if (Object.keys(next).length) return
    start(async () => {
      const r = await action(null, fd)
      if (r.ok) {
        formRef.current?.reset()
        setPreview(undefined)
        router.refresh()
      } else setErrors({ ...Object.fromEntries(Object.entries(r.fieldErrors).map(([k, v]) => [k, v[0]])), ...(r.formError ? { form: r.formError } : {}) })
    })
  }

  const err = (k: string) =>
    errors[k] && (
      <p id={`${id}-${k}-err`} role="alert" className="text-sm text-destructive">
        {errors[k]}
      </p>
    )

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid max-w-xl gap-3">
      {currentUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of a remote storage URL
        <img src={currentUrl} alt={currentAlt ?? ''} className="h-32 w-auto max-w-full rounded-input border border-border object-cover" />
      )}
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-file`}>{label}</Label>
        <Input id={`${id}-file`} name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={onFile} aria-invalid={!!errors.file} aria-describedby={errors.file ? `${id}-file-err` : undefined} />
        {err('file')}
      </div>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img src={preview} alt="Pratinjau" className="h-32 w-auto max-w-full rounded-input border border-border object-cover" />
      )}
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-alt`}>{`Teks alt ${label}`}</Label>
        <Input id={`${id}-alt`} name="alt" maxLength={200} defaultValue="" aria-invalid={!!errors.alt} aria-describedby={errors.alt ? `${id}-alt-err` : undefined} />
        {err('alt')}
      </div>
      {err('form')}
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? 'Mengunggah…' : `Unggah ${label}`}
      </Button>
    </form>
  )
}
