import 'server-only'
import { updateTag } from 'next/cache'
import { z } from 'zod'
import { type ActionResult, fail, uuid } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

/** Validate fd against schema, then insert (id null) or update row id; a 0-row update is "not found". */
export async function saveRow(
  table: 'credentials' | 'experiences' | 'skills',
  schema: z.ZodType<object>,
  tags: string[],
  id: string | null,
  fd: FormData,
  uniqueError?: Record<string, string[]>,
): Promise<ActionResult> {
  await requireAdmin()
  if (id && !uuid.safeParse(id).success) return fail('ID tidak valid')
  const parsed = schema.safeParse(Object.fromEntries(fd))
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const q = (await createServerClient()).from(table)
  const row = parsed.data as never // the schema matches the table; the union of table types can't express that
  const { data, error } = id ? await q.update(row).eq('id', id).select('id') : await q.insert(row).select('id')
  if (error) return uniqueError && error.code === '23505' ? { ok: false, fieldErrors: uniqueError } : fail(`Gagal menyimpan: ${error.message}`)
  if (!data.length) return fail('Data tidak ditemukan')
  for (const t of tags) updateTag(t)
  return { ok: true }
}
