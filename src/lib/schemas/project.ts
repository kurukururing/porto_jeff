import { z } from 'zod'

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null)

const httpsUrl = z
  .string()
  .trim()
  .nullish()
  .transform((v) => v || null)
  .refine((v) => {
    if (v === null) return true
    try {
      return new URL(v).protocol === 'https:'
    } catch {
      return false
    }
  }, 'Harus URL https')

export const projectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Huruf kecil, angka, dan tanda hubung'),
    type: z.enum(['fullstack', 'uiux', 'both']),
    status: z.enum(['draft', 'published']),
    featured: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).default(0),
    title_id: z.string().trim().min(1, 'Wajib diisi').max(120),
    title_en: text(120),
    summary_id: z.string().trim().min(1, 'Wajib diisi').max(300),
    summary_en: text(300),
    role_id: z.string().trim().min(1, 'Wajib diisi').max(120),
    role_en: text(120),
    year: z.coerce.number().int().min(2000, 'Tahun 2000–2100').max(2100, 'Tahun 2000–2100'),
    github_url: httpsUrl,
    demo_url: httpsUrl,
    figma_url: httpsUrl,
    // server-set from storage (http on local), so not validated as https and never read from the form
    cover_url: z.string().nullish(),
    cover_alt: text(200),
    skill_ids: z.array(z.string().uuid()).default([]),
  })
  .refine((v) => !v.cover_url || v.cover_alt, { path: ['cover_alt'], message: 'Wajib diisi bila ada cover' })

export type ProjectInput = z.input<typeof projectSchema>
export type ProjectData = z.output<typeof projectSchema>

/** Same shape for client and server: FormData -> raw object for projectSchema. */
export function projectFromForm(fd: FormData): Record<string, unknown> {
  const o: Record<string, unknown> = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === 'string'))
  delete o.cover_url
  o.featured = fd.get('featured') === 'on'
  o.skill_ids = fd.getAll('skill_ids')
  return o
}
