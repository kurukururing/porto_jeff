'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState, useTransition } from 'react'
import { z } from 'zod'
import type { ProjectResult } from '@/app/admin/(dash)/projects/actions'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { projectFromForm, projectSchema } from '@/lib/schemas/project'
import type { Database } from '@/lib/supabase/database.types'

type Project = Database['public']['Tables']['projects']['Row']
type Errors = Record<string, string[]>
type Props = {
  action: (prev: ProjectResult | null, fd: FormData) => Promise<ProjectResult>
  skills: { id: string; name: string }[]
  project?: Project
  skillIds?: string[]
}

function Field({ name, label, errors, children }: { name: string; label: string; errors: Errors; children: React.ReactNode }) {
  const err = errors[name]?.[0]
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {err && (
        <p id={`${name}-err`} role="alert" className="text-sm text-destructive">
          {err}
        </p>
      )}
    </div>
  )
}

export function ProjectForm({ action, skills, project, skillIds = [] }: Props) {
  const router = useRouter()
  const [state, dispatch, pending] = useActionState(action, null)
  const [, startTransition] = useTransition()
  const [clientErrors, setClientErrors] = useState<Errors>({})
  const errors: Errors = { ...(state && !state.ok ? state.fieldErrors : {}), ...clientErrors }
  const p = project

  useEffect(() => {
    if (state?.ok) router.push('/admin/projects')
  }, [state, router])

  // Plain onSubmit (not <form action>) so React does not reset the fields after a failed save.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const check = projectSchema.safeParse({ ...projectFromForm(fd), cover_url: p?.cover_url ?? undefined })
    if (!check.success) return setClientErrors(z.flattenError(check.error).fieldErrors as Errors)
    setClientErrors({})
    startTransition(() => dispatch(fd))
  }

  const common = (name: string) => ({ id: name, name, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined })
  const lang = (l: 'id' | 'en') => {
    const L = l.toUpperCase()
    const v = (k: 'title' | 'summary' | 'role') => p?.[`${k}_${l}` as keyof Project] as string | null | undefined
    return (
      <div className="grid content-start gap-4">
        <Field name={`title_${l}`} label={`Judul (${L})`} errors={errors}>
          <Input {...common(`title_${l}`)} defaultValue={v('title') ?? ''} />
        </Field>
        <Field name={`summary_${l}`} label={`Ringkasan (${L})`} errors={errors}>
          <Textarea {...common(`summary_${l}`)} rows={4} defaultValue={v('summary') ?? ''} />
        </Field>
        <Field name={`role_${l}`} label={`Peran (${L})`} errors={errors}>
          <Input {...common(`role_${l}`)} defaultValue={v('role') ?? ''} />
        </Field>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-5xl gap-8">
      {state && !state.ok && state.formError && (
        <p role="alert" className="rounded-input border border-destructive p-3 text-sm text-destructive">
          {state.formError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="slug" label="Slug" errors={errors}>
          <Input {...common('slug')} defaultValue={p?.slug ?? ''} autoComplete="off" />
        </Field>
        <Field name="year" label="Tahun" errors={errors}>
          <Input {...common('year')} type="number" defaultValue={p?.year ?? new Date().getFullYear()} />
        </Field>
        <Field name="type" label="Tipe" errors={errors}>
          <Select name="type" defaultValue={p?.type ?? 'fullstack'}>
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fullstack">Fullstack</SelectItem>
              <SelectItem value="uiux">UI/UX</SelectItem>
              <SelectItem value="both">Keduanya</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field name="status" label="Status" errors={errors}>
          <Select name="status" defaultValue={p?.status ?? 'draft'}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field name="sort_order" label="Urutan" errors={errors}>
          <Input {...common('sort_order')} type="number" min={0} defaultValue={p?.sort_order ?? 0} />
        </Field>
        <div className="flex items-center gap-3 self-end pb-2">
          <Switch id="featured" name="featured" defaultChecked={p?.featured ?? false} />
          <Label htmlFor="featured">Featured</Label>
        </div>
      </div>

      <Tabs defaultValue="id">
        <TabsList className="lg:hidden">
          <TabsTrigger value="id">Indonesia</TabsTrigger>
          <TabsTrigger value="en">English</TabsTrigger>
        </TabsList>
        <div className="grid gap-8 lg:grid-cols-2">
          {/* forceMount: inactive tab fields must still be submitted; lg shows both columns. */}
          {(['id', 'en'] as const).map((l) => (
            <TabsContent key={l} value={l} forceMount className="data-[state=inactive]:hidden lg:data-[state=inactive]:block">
              {lang(l)}
            </TabsContent>
          ))}
        </div>
      </Tabs>

      <div className="grid gap-4 sm:grid-cols-2">
        {(['github_url', 'demo_url', 'figma_url'] as const).map((k) => (
          <Field key={k} name={k} label={`URL ${k.split('_')[0]}`} errors={errors}>
            <Input {...common(k)} type="url" placeholder="https://" defaultValue={p?.[k] ?? ''} />
          </Field>
        ))}
        <Field name="cover_alt" label="Teks alt cover" errors={errors}>
          <Input {...common('cover_alt')} defaultValue={p?.cover_alt ?? ''} />
        </Field>
      </div>

      <fieldset className="grid gap-3">
        <legend className="mb-1 text-sm font-medium">Skills</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {skills.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <Checkbox id={`skill-${s.id}`} name="skill_ids" value={s.id} defaultChecked={skillIds.includes(s.id)} />
              <Label htmlFor={`skill-${s.id}`}>{s.name}</Label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? 'Menyimpan…' : 'Simpan'}
        </Button>
        <Link href="/admin/projects" className={buttonVariants({ variant: 'outline' })}>
          Batal
        </Link>
        {p && (
          <Link href={`/admin/projects/${p.id}/preview`} className={buttonVariants({ variant: 'secondary' })}>
            Preview
          </Link>
        )}
      </div>
    </form>
  )
}
