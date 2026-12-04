import { describe, expect, it } from 'vitest'
import { figmaEmbedUrl } from '@/lib/figma'

describe('figmaEmbedUrl', () => {
  it('null for null/malformed', () => {
    expect(figmaEmbedUrl(null)).toBeNull()
    expect(figmaEmbedUrl('not a url')).toBeNull()
  })
  it('rejects lookalike host', () => expect(figmaEmbedUrl('https://evilfigma.com/proto/x')).toBeNull())
  it('rejects http', () => expect(figmaEmbedUrl('http://www.figma.com/proto/x')).toBeNull())
  it('rejects non-proto', () => expect(figmaEmbedUrl('https://www.figma.com/design/x')).toBeNull())
  it('embeds proto', () =>
    expect(figmaEmbedUrl('https://www.figma.com/proto/x')).toBe(
      'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2Fx',
    ))
})
