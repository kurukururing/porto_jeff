import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locale as rootLocale } from 'next/root-params'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { DotField } from '@/components/effects/DotField'
import { PointerEffects } from '@/components/effects/PointerEffects'
import { Preloader } from '@/components/effects/Preloader'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { Providers } from '@/components/providers'
import { routing } from '@/i18n/routing'
import { getProfile } from '@/lib/content/profile'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { fontVars } from '../fonts'
import '../globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale()
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: 'meta' })
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: t('title'),
    description: t('description'),
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await rootLocale()
  if (!hasLocale(routing.locales, locale)) notFound()
  const [t, profile] = await Promise.all([getTranslations('whatsapp'), getProfile()])
  const waUrl = buildWhatsAppUrl(profile?.whatsapp, t('greeting'))
  return (
    <html lang={locale} suppressHydrationWarning className={`${fontVars} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <NextIntlClientProvider>
          <Providers>
            <Preloader />
            <PointerEffects />
            <DotField />
            <Navbar />
            {children}
            <Footer locale={locale} />
            {waUrl && <WhatsAppButton href={waUrl} label={t('label')} />}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
