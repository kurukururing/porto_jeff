// Client-safe (no server imports): used by the browser for instant feedback and by the server as the real check.
const RULES = {
  image: { max: 2 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
  cv: { max: 5 * 1024 * 1024, types: ['application/pdf'] },
} as const

export type UploadRule = keyof typeof RULES
export type UploadCheck = { ok: true } | { ok: false; error: 'too_large' | 'bad_type' }

export function validateUpload(file: { size: number; type: string }, rule: UploadRule): UploadCheck {
  const r = RULES[rule]
  if (!(r.types as readonly string[]).includes(file.type)) return { ok: false, error: 'bad_type' }
  if (file.size > r.max) return { ok: false, error: 'too_large' }
  return { ok: true }
}

export const uploadMessage = (rule: UploadRule, error: 'too_large' | 'bad_type') =>
  error === 'too_large'
    ? `Maksimal ${rule === 'image' ? 2 : 5} MB`
    : rule === 'image'
      ? 'Format harus JPG, PNG, WEBP, atau AVIF'
      : 'Format harus PDF'
