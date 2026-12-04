import type { MetadataRoute } from 'next'
import { getProjects } from '@/lib/content/projects'
import { routing } from '@/i18n/routing'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ['', ...(await getProjects()).map((p) => `/projects/${p.slug}`)]
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${base}/${l}${path}`])) },
    })),
  )
}
