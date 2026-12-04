import 'server-only'
import { z } from 'zod'
import { createServerClient } from '@/lib/supabase/server'
import { type UploadRule, uploadMessage, validateUpload } from '@/lib/upload-rules'

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'application/pdf': 'pdf' }

/** Validates on the server (the client check is only UX), stores under a random name, returns the public URL. */
export async function uploadFile(bucket: 'media' | 'cv', file: File, rule: UploadRule): Promise<{ url: string }> {
  const check = validateUpload(file, rule)
  if (!check.ok) throw new Error(uploadMessage(rule, check.error))
  const path = `${crypto.randomUUID()}.${EXT[file.type]}` // ext from the validated mime, never the user filename
  const supabase = await createServerClient()
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type })
  if (error) throw new Error(error.message)
  return { url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl }
}

/** Best effort: only URLs inside our own bucket are touched; failures are logged, never thrown. */
export async function removeUploads(bucket: 'media' | 'cv', urls: (string | null | undefined)[]) {
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`
  const paths = urls.flatMap((u) => (u?.startsWith(prefix) ? [decodeURIComponent(u.slice(prefix.length))] : []))
  if (!paths.length) return
  const { error } = await (await createServerClient()).storage.from(bucket).remove(paths)
  if (error) console.error('storage cleanup failed', paths, error.message)
}

const altSchema = z.string().trim().min(1, 'Teks alt wajib diisi').max(200)

/** FormData { file, alt } -> validated upload; stores the file and returns its URL, or a field-level failure. */
export async function uploadImage(fd: FormData): Promise<{ url: string; alt: string } | { ok: false; fieldErrors: Record<string, string[]> }> {
  const alt = altSchema.safeParse(fd.get('alt'))
  if (!alt.success) return { ok: false, fieldErrors: { alt: [alt.error.issues[0].message] } }
  const file = fd.get('file')
  if (!(file instanceof File) || !file.size) return { ok: false, fieldErrors: { file: ['Pilih gambar'] } }
  try {
    return { url: (await uploadFile('media', file, 'image')).url, alt: alt.data }
  } catch (e) {
    return { ok: false, fieldErrors: { file: [e instanceof Error ? e.message : 'Gagal mengunggah'] } }
  }
}
