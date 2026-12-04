import { z } from 'zod'
import { httpsUrl, text } from './common'

const social = httpsUrl.transform((v) => v ?? undefined)

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Wajib diisi').max(120),
  campus: z.string().trim().max(160).default(''),
  roles_id: z.string().trim().max(200).default(''),
  roles_en: text(200),
  bio_id: z.string().trim().max(2000).default(''),
  bio_en: text(2000),
  email: z.string().trim().pipe(z.email('Email tidak valid')),
  whatsapp: z
    .string()
    .trim()
    .regex(/^(62\d{8,13})?$/, 'Format 62xxxxxxxxxx (tanpa + atau 0)')
    .transform((v) => v || null),
  socials: z.object({ github: social, linkedin: social, instagram: social }),
  // exactly 3: the public About shows three stat cards, so each needs a value and an ID label
  stats: z
    .array(z.object({ value: z.string().trim().min(1, 'Wajib diisi').max(20), label_id: z.string().trim().min(1, 'Wajib diisi').max(60), label_en: text(60) }))
    .length(3),
})

/** FormData -> raw object for profileSchema (flat stat1_value… / social_github fields). */
export function profileFromForm(fd: FormData): Record<string, unknown> {
  const s = (k: string) => String(fd.get(k) ?? '')
  const o = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === 'string'))
  return {
    ...o,
    socials: { github: s('social_github'), linkedin: s('social_linkedin'), instagram: s('social_instagram') },
    stats: [1, 2, 3].map((i) => ({ value: s(`stat${i}_value`), label_id: s(`stat${i}_label_id`), label_en: s(`stat${i}_label_en`) })),
  }
}
