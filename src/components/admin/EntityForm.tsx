'use client'

import { useRouter } from 'next/navigation'
import { Check, CircleAlert, Loader2, PencilLine, Plus } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'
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
  /** Fields sharing a group render together in one titled card (EntityForm only). */
  group?: string
  wide?: boolean
}
type Action = (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>
type Props = { fields: FieldDef[]; action: Action; submitLabel?: string; savedMessage?: string; onSaved?: () => void }

function FieldRow({ f, err }: { f: FieldDef; err?: string }) {
  const describedBy = err ? `${f.name}-err` : f.hint ? `${f.name}-hint` : undefined
  const common = { id: f.name, name: f.name, 'aria-invalid': !!err, 'aria-describedby': describedBy }
  return (
    <div className={`grid content-start gap-1.5 ${f.type === 'textarea' || f.wide ? 'sm:col-span-2' : ''}`}>
      <Label htmlFor={f.name}>{f.label}</Label>
      {f.type === 'textarea' ? (
        <Textarea {...common} rows={4} defaultValue={f.value ?? ''} />
      ) : f.type === 'select' ? (
        <Select name={f.name} defaultValue={f.value ? String(f.value) : undefined}>
          <SelectTrigger id={f.name} className="w-full" aria-invalid={!!err} aria-describedby={describedBy}>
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
      {/* the error replaces the hint, so one message sits under the field */}
      {err ? <FieldError id={`${f.name}-err`}>{err}</FieldError> : f.hint && <p id={`${f.name}-hint`} className="text-xs text-muted-foreground">{f.hint}</p>}
    </div>
  )
}

export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-sm text-destructive">
      <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  )
}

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

  const groups = [...new Set(fields.map((f) => f.group))]
  const grouped = groups[0] !== undefined
  const grid = 'grid gap-x-4 gap-y-5 sm:grid-cols-2'
  return (
    <form onSubmit={onSubmit} noValidate className={grouped ? 'grid gap-6' : `${grid} max-w-3xl`}>
      {grouped
        ? groups.map((g, i) => (
            <fieldset key={g} className="admin-rise min-w-0 rounded-card border border-border bg-card" style={{ '--i': i } as React.CSSProperties}>
              <legend className="sr-only">{g}</legend>
              <div aria-hidden className="flex items-baseline gap-3 border-b border-border px-5 py-4 sm:px-6">
                <span className="font-mono text-label text-brand-text">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-heading text-2xl italic">{g}</span>
              </div>
              <div className={`${grid} p-5 sm:p-6`}>
                {fields.filter((f) => f.group === g).map((f) => (
                  <FieldRow key={f.name} f={f} err={errors[f.name]} />
                ))}
              </div>
            </fieldset>
          ))
        : fields.map((f) => <FieldRow key={f.name} f={f} err={errors[f.name]} />)}
      {errors.form && (
        <div className="sm:col-span-2">
          <FieldError>{errors.form}</FieldError>
        </div>
      )}
      <div className={grouped ? 'admin-glass sticky bottom-4 z-10 flex items-center gap-3 rounded-pill p-2 pl-5 shadow-lg' : 'flex items-center gap-3 border-t border-border pt-4 sm:col-span-2'}>
        {grouped && <p className="hidden flex-1 text-sm text-muted-foreground sm:block">Perubahan baru tampil di situs setelah disimpan.</p>}
        {saved && savedMessage && (
          <p role="status" className="flex items-center gap-1.5 text-sm text-success max-sm:flex-1">
            <Check className="size-4" aria-hidden />
            {savedMessage}
          </p>
        )}
        <Button type="submit" disabled={pending} className={grouped ? 'ml-auto' : ''}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? 'Menyimpan…' : submitLabel}
        </Button>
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
        <Button variant={edit ? 'outline' : 'default'} size={edit ? 'sm' : 'default'} aria-label={triggerLabel}>
          {edit ? <PencilLine aria-hidden /> : <Plus aria-hidden />}
          {trigger}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-3xl">
        <DialogHeader className="border-b border-border pb-4">
          <p className="font-mono text-label uppercase text-brand-text">{edit ? 'Edit' : 'Baru'}</p>
          <DialogTitle className="font-heading text-3xl italic">{title}</DialogTitle>
          <DialogDescription>Isi kolom lalu simpan; kesalahan muncul tepat di bawah kolomnya.</DialogDescription>
        </DialogHeader>
        <EntityForm {...form} onSaved={() => setOpen(false)} />
        {children && <div className="border-t border-border pt-6">{children}</div>}
      </DialogContent>
    </Dialog>
  )
}
