export function getNextProject<T extends { slug: string }>(items: T[], slug: string): T | null {
  const i = items.findIndex((p) => p.slug === slug)
  return i === -1 || items.length < 2 ? null : items[(i + 1) % items.length]
}
