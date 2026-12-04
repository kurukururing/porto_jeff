import { z } from 'zod'
import { SKILL_CATEGORIES } from '@/lib/content/skills'

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Wajib diisi').max(60),
  category: z.enum(SKILL_CATEGORIES, 'Pilih kategori'),
  sort_order: z.coerce.number().int().min(0).default(0),
})
