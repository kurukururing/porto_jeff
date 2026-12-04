import { z } from 'zod'

export const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null)

export const httpsUrl = z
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
