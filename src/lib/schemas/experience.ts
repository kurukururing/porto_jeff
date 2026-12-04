import { z } from 'zod'
import { text } from './common'

// one bullet per line
const lines = z
  .string()
  .nullish()
  .transform((v) => (v ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean))

export const experienceSchema = z
  .object({
    kind: z.enum(['work', 'education', 'organization'], 'Pilih jenis'),
    title_id: z.string().trim().min(1, 'Wajib diisi').max(160),
    title_en: text(160),
    org: z.string().trim().min(1, 'Wajib diisi').max(160),
    start_date: z.string().min(1, 'Wajib diisi'),
    end_date: text(10),
    description_id: z.string().trim().max(1000).default(''),
    description_en: text(1000),
    bullets_id: lines,
    bullets_en: lines,
  })
  .refine((v) => !v.end_date || v.end_date >= v.start_date, { path: ['end_date'], message: 'Tanggal selesai tidak boleh sebelum mulai' })
