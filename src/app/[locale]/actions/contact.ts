'use server'

import { headers } from 'next/headers'
import { Resend } from 'resend'
import { getClientIp } from '@/lib/client-ip'
import { hashIp, isRateLimited } from '@/lib/rate-limit'
import { contactSchema } from '@/lib/schemas/contact'
import { createAdminClient } from '@/lib/supabase/admin'

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | {
      status: 'error'
      fieldErrors?: Record<string, string[]>
      message?: 'rate_limited' | 'server'
      values?: { name: string; email: string; message: string }
    }

export async function submitContact(_: ContactState, formData: FormData): Promise<ContactState> {
  // Bots get a fake success and nothing is stored.
  if (String(formData.get('website') ?? '') !== '') return { status: 'success' }

  const raw = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    message: String(formData.get('message') ?? ''),
    website: '',
  }
  const values = { name: raw.name, email: raw.email, message: raw.message }
  const parsed = contactSchema.safeParse(raw)
  if (!parsed.success) {
    return { status: 'error', fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>, values }
  }

  const salt = process.env.RATE_LIMIT_SALT || (process.env.NODE_ENV === 'production' ? '' : 'dev-salt')
  if (!salt) {
    console.error('contact: RATE_LIMIT_SALT is not set')
    return { status: 'error', message: 'server', values }
  }
  const ipHash = hashIp(getClientIp(await headers()), salt)
  const { name, email, message } = parsed.data

  let id: string
  // Declared outside try so the email step can mark the row; created inside so a missing key is a form error, not a 500.
  let db: ReturnType<typeof createAdminClient>
  try {
    db = createAdminClient()
    if (await isRateLimited(db, ipHash)) return { status: 'error', message: 'rate_limited', values }
    const { data, error } = await db
      .from('messages')
      .insert({ name, email, body: message, ip_hash: ipHash, email_sent: false })
      .select('id')
      .single()
    if (error) throw error
    id = data.id
  } catch (e) {
    console.error('contact: store failed', e)
    return { status: 'error', message: 'server', values }
  }

  // The message is saved; a failed email only leaves email_sent=false for the admin inbox.
  try {
    const to = process.env.CONTACT_TO_EMAIL
    const key = process.env.RESEND_API_KEY
    if (!to || !key) throw new Error('RESEND_API_KEY or CONTACT_TO_EMAIL not set')
    const { error } = await new Resend(key).emails.send(
      {
        from: 'Portfolio <onboarding@resend.dev>', // fixed: never visitor input
        to,
        replyTo: email,
        subject: `Pesan baru dari ${name}`.replace(/\s+/g, ' ').slice(0, 150),
        text: `Dari: ${name} <${email}>\n\n${message}`, // text only, nothing to escape
      },
      { idempotencyKey: id },
    )
    if (error) throw new Error(error.message)
    await db.from('messages').update({ email_sent: true }).eq('id', id)
  } catch (e) {
    console.error('contact: email failed', e)
  }
  return { status: 'success' }
}
