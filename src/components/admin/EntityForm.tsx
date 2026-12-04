'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'date' | 'url' | 'email' | 'select'
  options?: { value: string; label: string }[]
  value?: string | number | null
  hint?: string
}
type Action = (prev: ProjectResult | null, fd: FormData) => Promise<ProjectResult>
type Props = { fields: FieldDef[]; action: Action; submitLabel?: string; savedMessage?: string; onSaved?: () => void }

/** Server-validated form driven by a field list; the server returns fieldErrors keyed by field name. */
export function EntityForm({ fields, action, submitLabel = 'Simpan', savedMessage, onSaved }: Props) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  // Plain onSubmit (not <form action>) so React does not reset the fields after a failed save.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    start(async () => {
      const r = await action(null, fd)
      setSaved(r.ok)
      if (r.ok) {
        setErrors({})
        router.refresh()
        onSaved?.()
      } else {
        const known = new Set(fields.map((f) => f.name))
        const entries = Object.entries(r.fieldErrors)
        // errors for keys with no rendered field must not vanish: show them in the form-level slot
        const orphan = entries.filter(([k]) => !known.has(k)).map(([k, v]) => `${k}: ${v[0]}`)
        const form = [r.formError, ...orphan].filter(Boolean).join('; ')
        setErrors({ ...Object.fromEntries(entries.filter(([k]) => known.has(k)).map(([k, v]) => [k, v[0]])), ...(form ? { form } : {}) })
      }
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const err = errors[f.name]
        const common = { id: f.name, name: f.name, 'aria-invalid': !!err, 'aria-describedby': err ? `${f.name}-err` : undefined }
        return (
          <div key={f.name} className={`grid content-start gap-1.5 ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
            <Label htmlFor={f.name}>{f.label}</Label>
            {f.type === 'textarea' ? (
              <Textarea {...common} rows={4} defaultValue={f.value ?? ''} />
            ) : f.type === 'select' ? (
              <Select name={f.name} defaultValue={f.value ? String(f.value) : undefined}>
                <SelectTrigger id={f.name} className="w-full" aria-invalid={!!err} aria-describedby={common['aria-describedby']}>
                  <SelectValue placeholder="Pilih…" />
                </SelectTrigger>
                <SelectContent>
                  {f.options?.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input {...common} type={f.type ?? 'text'} defaultValue={f.value ?? ''} {...(f.type === 'number' ? { min: 0 } : {})} />
            )}
            {f.hint && <p className="text-sm text-muted-foreground">{f.hint}</p>}
            {err && (
              <p id={`${f.name}-err`} role="alert" className="text-sm text-destructive">
                {err}
              </p>
            )}
          </div>
        )
      })}
      {errors.form && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {errors.form}
        </p>
      )}
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Menyimpan…' : submitLabel}
        </Button>
        {saved && savedMessage && <p role="status" className="text-sm text-success">{savedMessage}</p>}
      </div>
    </form>
  )
}

/** The form in a dialog (add / edit rows); `children` renders below the form, e.g. an image upload. */
export function EntityDialog({ title, trigger, triggerLabel, edit, children, ...form }: Props & { title: string; trigger: string; triggerLabel?: string; edit?: boolean; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={edit ? 'secondary' : 'default'} size={edit ? 'sm' : 'default'} aria-label={triggerLabel}>
          {trigger}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <EntityForm {...form} onSaved={() => setOpen(false)} />
        {children}
      </DialogContent>
    </Dialog>
  )
}
