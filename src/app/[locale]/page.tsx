import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ThemeToggle } from '@/components/layout/ThemeToggle'

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('common')
  return (
    <main className="p-6">
      <ThemeToggle label={t('theme')} />
    </main>
  )
}
