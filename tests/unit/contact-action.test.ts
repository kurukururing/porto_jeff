import { createClient } from '@supabase/supabase-js'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/lib/supabase/database.types'

vi.mock('server-only', () => ({}))
const send = vi.fn()
vi.mock('resend', () => ({ Resend: class { emails = { send } } }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.77' }) }))

import { submitContact } from '@/app/[locale]/actions/contact'
import { hashIp } from '@/lib/rate-limit'

const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const hash = () => hashIp('203.0.113.77', process.env.RATE_LIMIT_SALT!)
const clean = () => db.from('messages').delete().eq('ip_hash', hash())
const form = (over: Record<string, string> = {}) => {
  const f = new FormData()
  for (const [k, v] of Object.entries({ name: 'Budi', email: 'budi@example.com', message: 'Pesan uji unit action', website: '', ...over })) f.set(k, v)
  return f
}

describe('submitContact', () => {
  beforeEach(async () => {
    await clean()
    send.mockReset()
    vi.stubEnv('RESEND_API_KEY', 're_test')
    vi.stubEnv('CONTACT_TO_EMAIL', 'me@example.com')
  })
  afterAll(async () => void (await clean()))

  it('stores the message and returns success even when Resend throws', async () => {
    send.mockRejectedValue(new Error('boom'))
    expect(await submitContact({ status: 'idle' }, form())).toEqual({ status: 'success' })
    const { data } = await db.from('messages').select('email_sent, body').eq('ip_hash', hash())
    expect(data).toEqual([{ email_sent: false, body: 'Pesan uji unit action' }])
  })
  it('treats a Resend error result as a failed send', async () => {
    send.mockResolvedValue({ data: null, error: { message: 'bad' } })
    expect((await submitContact({ status: 'idle' }, form())).status).toBe('success')
    const { data } = await db.from('messages').select('email_sent').eq('ip_hash', hash())
    expect(data).toEqual([{ email_sent: false }])
  })
  it('marks email_sent=true, uses a fixed From and visitor email as reply-to', async () => {
    send.mockResolvedValue({ data: { id: 'x' }, error: null })
    await submitContact({ status: 'idle' }, form({ name: '<b>Evil</b>\r\nBcc: a@b.c' }))
    const { data } = await db.from('messages').select('email_sent, id').eq('ip_hash', hash())
    expect(data?.[0].email_sent).toBe(true)
    const [payload, opts] = send.mock.calls[0]
    expect(payload.from).toBe('Portfolio <onboarding@resend.dev>')
    expect(payload.replyTo).toBe('budi@example.com')
    expect(payload.to).toBe('me@example.com')
    expect(payload.html).toBeUndefined()
    expect(payload.subject).not.toMatch(/[\r\n]/)
    expect(opts.idempotencyKey).toBe(data?.[0].id)
  })
  it('stores with email_sent=false when Resend is not configured', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    expect((await submitContact({ status: 'idle' }, form())).status).toBe('success')
    expect(send).not.toHaveBeenCalled()
    const { data } = await db.from('messages').select('email_sent').eq('ip_hash', hash())
    expect(data).toEqual([{ email_sent: false }])
  })
  it('silently succeeds without storing when the honeypot is filled', async () => {
    expect(await submitContact({ status: 'idle' }, form({ website: 'spam' }))).toEqual({ status: 'success' })
    const { data } = await db.from('messages').select('id').eq('ip_hash', hash())
    expect(data).toEqual([])
  })
  it('returns field errors and does not store invalid input', async () => {
    const r = await submitContact({ status: 'idle' }, form({ name: '', email: 'x', message: 'short' }))
    expect(r.status).toBe('error')
    expect(Object.keys((r as { fieldErrors: object }).fieldErrors).sort()).toEqual(['email', 'message', 'name'])
  })
  it('rate limits the 4th message in the window', async () => {
    send.mockResolvedValue({ data: { id: 'x' }, error: null })
    for (let i = 0; i < 3; i++) expect((await submitContact({ status: 'idle' }, form())).status).toBe('success')
    expect(await submitContact({ status: 'idle' }, form())).toMatchObject({ status: 'error', message: 'rate_limited' })
  })
})
