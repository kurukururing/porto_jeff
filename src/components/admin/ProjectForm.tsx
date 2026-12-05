'use client'

import { Eye, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState, useTransition } from 'react'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { FieldError } from '@/components/admin/EntityForm'
import { Button } from '@/components/ui/button'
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
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>
  skills: { id: string; name: string }[]
  project?: Project
  skillIds?: string[]
}

function Field({ name, label, errors, hint, children }: { name: string; label: string; errors: Errors; hint?: string; children: React.ReactNode }) {
  const err = errors[name]?.[0]
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {err ? <FieldError id={`${name}-err`}>{err}</FieldError> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Section({ n, title, description, children }: { n: number; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="admin-rise min-w-0 rounded-card border border-border bg-card" style={{ '--i': n } as React.CSSProperties}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border px-5 py-4 sm:px-6">
        <span aria-hidden className="font-mono text-label text-brand-text">{String(n).padStart(2, '0')}</span>
        <h2 className="font-heading text-2xl italic">{title}</h2>
        {description && <p className="basis-full text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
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
    const check = projectSchema.safeParse({ ...projectFromForm(fd), cover_url: p?.cover_url, cover_alt: p?.cover_alt })
    if (!check.success) return setClientErrors(z.flattenError(check.error).fieldErrors as Errors)
    setClientErrors({})
    startTransition(() => dispatch(fd))
  }

  const common = (name: string) => ({ id: name, name, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined })
  const lang = (l: 'id' | 'en') => {
    const L = l.toUpperCase()
    const v = (k: 'title' | 'summary' | 'role') => p?.[`${k}_${l}` as keyof Project] as string | null | undefined
    return (
      <div className="grid content-start gap-5">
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
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      {state && !state.ok && state.formError && (
        <div className="rounded-input border border-destructive/40 bg-destructive/10 p-3">
          <FieldError>{state.formError}</FieldError>
        </div>
      )}

      <Section n={1} title="Detail" description="Alamat, tahun, kategori, dan visibilitas project.">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field name="slug" label="Slug" errors={errors} hint="Huruf kecil dan tanda hubung; jadi URL /projects/slug">
            <Input {...common('slug')} defaultValue={p?.slug ?? ''} autoComplete="off" className="font-mono" />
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
          <Field name="status" label="Status" errors={errors} hint="Draft hanya terlihat di admin">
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
          <Field name="sort_order" label="Urutan" errors={errors} hint="Angka kecil tampil lebih dulu">
            <Input {...common('sort_order')} type="number" min={0} defaultValue={p?.sort_order ?? 0} />
          </Field>
          <label htmlFor="featured" className="flex min-h-11 cursor-pointer items-center justify-between gap-3 self-start rounded-input border border-border bg-background px-3.5 py-2.5 sm:mt-6">
            <span className="grid">
              <span className="text-sm font-medium">Featured</span>
              <span className="text-xs text-muted-foreground">Ditampilkan lebih dulu</span>
            </span>
            <Switch id="featured" name="featured" defaultChecked={p?.featured ?? false} />
          </label>
        </div>
      </Section>

      <Section n={2} title="Konten" description="Teks Indonesia wajib; English opsional.">
        <Tabs defaultValue="id">
          <TabsList className="mb-5 lg:hidden">
            <TabsTrigger value="id">Indonesia</TabsTrigger>
            <TabsTrigger value="en">English</TabsTrigger>
          </TabsList>
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
            {/* forceMount: inactive tab fields must still be submitted; lg shows both columns. */}
            {(['id', 'en'] as const).map((l) => (
              <TabsContent key={l} value={l} forceMount className="data-[state=inactive]:hidden lg:px-6 lg:first:pl-0 lg:last:pr-0 lg:data-[state=inactive]:block">
                <p className="mb-4 hidden font-mono text-label uppercase text-muted-foreground lg:block">{l === 'id' ? 'Indonesia' : 'English'}</p>
                {lang(l)}
              </TabsContent>
            ))}
          </div>
        </Tabs>
      </Section>

      <Section n={3} title="Tautan" description="Kosongkan yang tidak ada; hanya https.">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-3">
          {(['github_url', 'demo_url', 'figma_url'] as const).map((k) => (
            <Field key={k} name={k} label={`URL ${k.split('_')[0]}`} errors={errors}>
              <Input {...common(k)} type="url" placeholder="https://" defaultValue={p?.[k] ?? ''} />
            </Field>
          ))}
        </div>
      </Section>

      <Section n={4} title="Skills" description="Teknologi yang dipakai di project ini.">
        <fieldset>
          <legend className="sr-only">Skills</legend>
          {skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada skill. Tambahkan di halaman Skills.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <label
                  key={s.id}
                  htmlFor={`skill-${s.id}`}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-pill border border-border bg-background py-1.5 pr-4 pl-3 text-sm transition-colors duration-150 ease-brand hover:border-primary/50 has-data-[state=checked]:border-primary/60 has-data-[state=checked]:bg-primary/10"
                >
                  <Checkbox id={`skill-${s.id}`} name="skill_ids" value={s.id} defaultChecked={skillIds.includes(s.id)} className="rounded-full" />
                  {s.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      </Section>

      <div className="admin-glass sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-pill p-2 shadow-lg">
        <Button asChild variant="ghost">
          <Link href="/admin/projects">
            Batal
          </Link>
        </Button>
        {p && (
          <Button asChild variant="outline">
            <Link href={`/admin/projects/${p.id}/preview`}>
              <Eye aria-hidden /> Preview
            </Link>
          </Button>
        )}
        <Button type="submit" disabled={pending} className="ml-auto">
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </div>
    </form>
  )
}
