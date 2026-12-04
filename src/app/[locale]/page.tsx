import { getTranslations, setRequestLocale } from 'next-intl/server'
import { About } from '@/components/sections/About'
import { Hero } from '@/components/sections/Hero'
import type { Locale } from '@/lib/i18n-field'
import { Section } from '@/components/common/Section'

const SECTIONS = [
  ['skills', 'skills'],
  ['projects', 'projects'],
  ['case-studies', 'caseStudies'],
  ['experience', 'experience'],
  ['credentials', 'credentials'],
  ['contact', 'contact'],
] as const

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('sections')
  return (
    <main>
      <Hero locale={locale as Locale} />
      <About locale={locale as Locale} />
      {SECTIONS.map(([id, key]) => (
        <Section key={id} id={id} label={t(`${key}.label`)} title={t(`${key}.title`)} isEmpty />
      ))}
    </main>
  )
}
