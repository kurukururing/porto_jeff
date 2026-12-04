import { z } from 'zod'
import { httpsUrl, text } from './common'

export const credentialSchema = z.object({
  kind: z.enum(['certificate', 'achievement'], 'Pilih jenis'),
  title: z.string().trim().min(1, 'Wajib diisi').max(160),
  issuer: z.string().trim().min(1, 'Wajib diisi').max(160),
  date: text(10),
  verify_url: httpsUrl,
  sort_order: z.coerce.number().int().min(0).default(0),
})
