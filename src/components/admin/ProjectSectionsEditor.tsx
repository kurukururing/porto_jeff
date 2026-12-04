'use client'

import { Check, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { saveProjectSections } from '@/app/admin/(dash)/projects/actions'
import { FieldError } from '@/components/admin/EntityForm'
import { StatusBadge } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

// Same order and labels as SECTION_ORDER / messages project.sections (Indonesian); kept local so this client file imports nothing server-side.
const KINDS = { problem: 'Masalah', research: 'Riset', persona: 'Persona', flow: 'Alur', wireframe: 'Wireframe', final: 'Desain akhir', result: 'Hasil', learning: 'Pembelajaran' }

type Section = { kind: string; body_id: string; body_en: string | null }

export function ProjectSectionsEditor({ projectId, sections }: { projectId: string; sections: Section[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const payload = Object.keys(KINDS).map((kind) => ({ kind, body_id: String(fd.get(`${kind}_id`) ?? ''), body_en: String(fd.get(`${kind}_en`) ?? '') }))
    start(async () => {
      const r = await saveProjectSections(projectId, payload)
      setMsg(r.ok ? { ok: true, text: 'Studi kasus tersimpan' } : { ok: false, text: r.formError ?? 'Gagal menyimpan' })
      if (r.ok) router.refresh()
    })
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      {Object.entries(KINDS).map(([kind, label], i) => {
        const s = sections.find((x) => x.kind === kind)
        return (
          <fieldset key={kind} className="grid gap-3 border-b border-border pb-6 lg:grid-cols-2 lg:gap-x-4">
            <legend className="mb-3 flex items-baseline gap-3">
              <span aria-hidden className="font-mono text-label text-brand-text">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-heading text-xl italic">{label}</span>
              {s?.body_id && <StatusBadge tone="success">Terisi</StatusBadge>}
            </legend>
            <div className="grid gap-1.5">
              <Label htmlFor={`${kind}_id`}>{`${label} (ID)`}</Label>
              <Textarea id={`${kind}_id`} name={`${kind}_id`} rows={4} defaultValue={s?.body_id ?? ''} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${kind}_en`}>{`${label} (EN)`}</Label>
              <Textarea id={`${kind}_en`} name={`${kind}_en`} rows={4} defaultValue={s?.body_en ?? ''} />
            </div>
          </fieldset>
        )
      })}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? 'Menyimpan…' : 'Perbarui studi kasus'}
        </Button>
        {msg &&
          (msg.ok ? (
            <p role="status" className="flex items-center gap-1.5 text-sm text-success">
              <Check className="size-4" aria-hidden />
              {msg.text}
            </p>
          ) : (
            <FieldError>{msg.text}</FieldError>
          ))}
      </div>
    </form>
  )
}
