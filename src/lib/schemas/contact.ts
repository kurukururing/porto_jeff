import { z } from 'zod'

const graphemes = new Intl.Segmenter()
const perceived = (s: string) => [...graphemes.segment(s)].length

// Messages are i18n keys under sections.contact.errors, not display text.
// Min counts user-perceived characters (grapheme clusters: stricter than the DB's >= 10).
// Max counts code points, the same unit as the DB check char_length <= 2000, so a pass here never fails the insert.
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'required').max(100, 'tooLong'),
  email: z.string().trim().min(1, 'required').max(254, 'tooLong').email('email'),
  message: z
    .string()
    .trim()
    .refine((s) => perceived(s) >= 10, 'tooShort')
    .refine((s) => [...s].length <= 2000, 'tooLong'),
  website: z.string().max(0), // honeypot
})
