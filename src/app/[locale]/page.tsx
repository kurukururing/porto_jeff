import { getTranslations, setRequestLocale } from 'next-intl/server'
import { About } from '@/components/sections/About'
import { CaseStudies } from '@/components/sections/CaseStudies'
import { Credentials } from '@/components/sections/Credentials'
import { Experience } from '@/components/sections/Experience'
import { Hero } from '@/components/sections/Hero'
import { Projects } from '@/components/sections/Projects'
import { Skills } from '@/components/sections/Skills'
import type { Locale } from '@/lib/i18n-field'
import { Section } from '@/components/common/Section'

const placeholder = (t: Awaited<ReturnType<typeof getTranslations>>, id: string, key: string) => (
  <Section key={id} id={id} label={t(`${key}.label`)} title={t(`${key}.title`)} isEmpty />
)

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('sections')
  return (
    <main>
      <Hero locale={locale as Locale} />
      <About locale={locale as Locale} />
      <Skills />
      <Projects locale={locale as Locale} />
      <CaseStudies locale={locale as Locale} />
      <Experience locale={locale as Locale} />
      <Credentials />
      {placeholder(t, 'contact', 'contact')}
    </main>
  )
}
