import { getTranslations } from 'next-intl/server'

export async function Footer() {
  const t = await getTranslations('footer')
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Gregorius Frederick Jefferson. {t('rights')}
        </p>
        <ul className="flex gap-4">
          {['GitHub', 'LinkedIn', 'Email'].map((s) => (
            <li key={s}>
              <a href="#contact" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                {s}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
