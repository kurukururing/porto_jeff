import { createClient } from '@supabase/supabase-js'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { isRateLimited } from '@/lib/rate-limit'
import type { Database } from '@/lib/supabase/database.types'

const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const H = 'unit-rate-limit'
const clean = () => db.from('messages').delete().eq('ip_hash', H)
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()
const row = (min: number) => ({ name: 'T', email: 't@example.com', body: 'pesan uji rate limit', ip_hash: H, created_at: ago(min) })

describe('isRateLimited', () => {
  beforeEach(async () => void (await clean()))
  afterAll(async () => void (await clean()))

  it('is true at 3 messages within 10 minutes', async () => {
    await db.from('messages').insert([row(1), row(2), row(9)])
    expect(await isRateLimited(db, H)).toBe(true)
  })
  it('is false when the third message is 11 minutes old', async () => {
    await db.from('messages').insert([row(1), row(2), row(11)])
    expect(await isRateLimited(db, H)).toBe(false)
  })
  it('is false for another hash', async () => {
    await db.from('messages').insert([row(1), row(2), row(3)])
    expect(await isRateLimited(db, 'other')).toBe(false)
  })
})
