import { describe, expect, it } from 'vitest'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

describe('buildWhatsAppUrl', () => {
  it('null for empty/null number', () => {
    expect(buildWhatsAppUrl('', 'Halo')).toBeNull()
    expect(buildWhatsAppUrl(null, 'Halo')).toBeNull()
  })
  it('builds wa.me link with encoded text', () => {
    expect(buildWhatsAppUrl('6281234567890', 'Halo Gregorius')).toBe('https://wa.me/6281234567890?text=Halo%20Gregorius')
  })
})
