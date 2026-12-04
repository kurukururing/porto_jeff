import type { Metadata } from 'next'
import { locale as rootLocale } from 'next/root-params'
import { getTranslations } from 'next-intl/server'
import { About } from '@/components/sections/About'
import { CaseStudies } from '@/components/sections/CaseStudies'
import { Contact } from '@/components/sections/Contact'
import { Credentials } from '@/components/sections/Credentials'
import { Experience } from '@/components/sections/Experience'
import { Hero } from '@/components/sections/Hero'
import { Projects } from '@/components/sections/Projects'
import { Skills } from '@/components/sections/Skills'
import type { Locale } from '@/lib/i18n-field'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale()
  const t = await getTranslations({ locale: locale as Locale, namespace: 'meta' })
  const title = t('title')
  const description = t('description')
  return {
    title,
    description,
    alternates: { canonical: `/${locale}`, languages: { id: '/id', en: '/en' } },
    openGraph: { title, description, locale, type: 'website', url: `/${locale}` },
  }
}

// Every section renders per-locale content, so there is no locale-independent shell to share across links.
export const instant = false

export default async function Home() {
  const locale = await rootLocale()
  return (
    <main>
      <Hero locale={locale as Locale} />
      <About locale={locale as Locale} />
      <Skills />
      <Projects locale={locale as Locale} />
      <CaseStudies locale={locale as Locale} />
      <Experience locale={locale as Locale} />
      <Credentials />
      <Contact />
    </main>
  )
}
