export function figmaEmbedUrl(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname
    if (u.protocol !== 'https:' || !(host === 'figma.com' || host.endsWith('.figma.com')) || !u.pathname.includes('/proto/')) return null
    return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`
  } catch {
    return null
  }
}
