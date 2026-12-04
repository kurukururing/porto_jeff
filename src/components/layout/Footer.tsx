import { cacheLife } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer() {
  const [t, year] = await Promise.all([getTranslations('footer'), currentYear()])
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
        <p>
          © {year} Gregorius Frederick Jefferson. {t('rights')}
        </p>
        <ul className="flex gap-4">
          {['GitHub', 'LinkedIn', 'Email'].map((s) => (
            <li key={s}>
              <Link href="/#contact" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                {s}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
