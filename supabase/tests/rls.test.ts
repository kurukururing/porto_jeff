import { createClient } from '@supabase/supabase-js'
import { describe, expect, test } from 'vitest'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } })
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })

describe('row level security (anon)', () => {
  test('anon cannot see draft project', async () => {
    const { data, error } = await anon.from('projects').select('id').eq('slug', 'draft-placeholder')
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  test('anon sees published projects', async () => {
    const { data } = await anon.from('projects').select('id')
    expect(data?.length).toBe(6)
  })

  test('anon cannot see sections of a draft project', async () => {
    const { data: draft } = await service.from('projects').select('id').eq('slug', 'draft-placeholder').single()
    const { data } = await anon.from('project_sections').select('id').eq('project_id', draft!.id)
    expect(data).toEqual([])
  })

  test('anon cannot read messages', async () => {
    const { data } = await anon.from('messages').select('id')
    expect(data ?? []).toEqual([])
  })

  test('anon cannot insert messages', async () => {
    const { error } = await anon.from('messages').insert({ name: 'x', email: 'x@x.co', body: 'hello world!', ip_hash: 'h' })
    expect(error).not.toBeNull()
  })

  test('anon cannot update projects', async () => {
    const { data } = await anon.from('projects').update({ title_id: 'hacked' }).neq('slug', '').select('id')
    expect(data ?? []).toEqual([])
  })

  test('message body shorter than 10 chars violates constraint', async () => {
    const { error } = await service.from('messages').insert({ name: 'x', email: 'x@x.co', body: '123456789', ip_hash: 'h' })
    expect(error?.code).toBe('23514')
  })
})
