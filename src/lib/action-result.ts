import { z } from 'zod'

/** What every admin server action returns; forms read fieldErrors/formError. */
export type ActionResult = { ok: true } | { ok: false; fieldErrors: Record<string, string[]>; formError?: string }

export const fail = (formError: string): ActionResult => ({ ok: false, fieldErrors: {}, formError })
export const uuid = z.string().uuid()
