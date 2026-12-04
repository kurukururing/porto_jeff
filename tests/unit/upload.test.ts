import { describe, expect, it } from 'vitest'
import { validateUpload } from '@/lib/upload-rules'

describe('validateUpload', () => {
  it('accepts a 2 MiB jpeg, rejects 1 byte more', () => {
    expect(validateUpload({ size: 2097152, type: 'image/jpeg' }, 'image')).toEqual({ ok: true })
    expect(validateUpload({ size: 2097153, type: 'image/jpeg' }, 'image')).toEqual({ ok: false, error: 'too_large' })
  })
  it('rejects pdf and svg as image', () => {
    expect(validateUpload({ size: 1, type: 'application/pdf' }, 'image')).toEqual({ ok: false, error: 'bad_type' })
    expect(validateUpload({ size: 1, type: 'image/svg+xml' }, 'image')).toEqual({ ok: false, error: 'bad_type' })
  })
  it('accepts a 4 MiB pdf cv, rejects larger or non-pdf', () => {
    expect(validateUpload({ size: 4194304, type: 'application/pdf' }, 'cv')).toEqual({ ok: true })
    expect(validateUpload({ size: 4194305, type: 'application/pdf' }, 'cv')).toEqual({ ok: false, error: 'too_large' })
    expect(validateUpload({ size: 1, type: 'image/png' }, 'cv')).toEqual({ ok: false, error: 'bad_type' })
  })
})
