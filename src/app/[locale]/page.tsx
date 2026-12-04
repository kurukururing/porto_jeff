import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { About } from '@/components/sections/About'
import { CaseStudies } from '@/components/sections/CaseStudies'
import { Contact } from '@/components/sections/Contact'
import { Credentials } from '@/components/sections/Credentials'
import { Experience } from '@/components/sections/Experience'
import { Hero } from '@/components/sections/Hero'
import { Projects } from '@/components/sections/Projects'
import { Skills } from '@/components/sections/Skills'
import type { Locale } from '@/lib/i18n-field'

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  const title = t('title')
  const description = t('description')
  return {
    title,
    description,
    alternates: { canonical: `/${locale}`, languages: { id: '/id', en: '/en' } },
    openGraph: { title, description, locale, type: 'website', url: `/${locale}` },
  }
}

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale)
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
