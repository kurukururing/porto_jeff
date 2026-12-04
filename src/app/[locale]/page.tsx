import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Section } from '@/components/common/Section'

const SECTIONS = [
  ['about', 'about'],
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
      <section id="hero" className="mx-auto max-w-[1120px] px-6 pt-40 pb-section">
        <p className="font-mono text-label uppercase text-brand-text">{t('hero.label')}</p>
        <h1 className="mt-4 font-display text-hero italic">{t('hero.title')}</h1>
      </section>
      {SECTIONS.map(([id, key]) => (
        <Section key={id} id={id} label={t(`${key}.label`)} title={t(`${key}.title`)} isEmpty />
      ))}
    </main>
  )
}
