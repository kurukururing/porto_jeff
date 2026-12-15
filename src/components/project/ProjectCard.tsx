import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Reveal } from '@/components/effects/Reveal'
import { Placeholder } from '@/components/common/Placeholder'
import { Link } from '@/i18n/navigation'
import { CHIP } from '@/lib/site'

export type CardItem = {
  slug: string
  type: 'fullstack' | 'uiux' | 'both'
  title_id: string
  title_en: string | null
  skills: { name: string }[]
  title: string
  role: string
  year: number | null
  hasCaseStudy: boolean
  category: string
  cover_url: string | null
  cover_alt: string | null
}

const nn = (n: number) => String(n).padStart(2, '0')

/** One fly-through step. Immersive: a full-screen step whose cover is drawn on the canvas (build.ts covers), card bottom-left. */
export function ProjectCard({ item, coverPlaceholder, index, total }: { item: CardItem; coverPlaceholder: string; index: number; total: number }) {
  const t = useTranslations('sections.projects')
  const href = `/projects/${item.slug}`
  return (
    <li data-step data-cover={item.cover_url ?? ''} className="relative immersive:flex immersive:min-h-svh immersive:items-end immersive:pt-16 immersive:pb-24 lg:immersive:pb-16">
      {/* Click target over the canvas cover; same centre and size as the cover in build.ts (lg = vw ≥ 1024). */}
      <Link
        href={href}
        aria-hidden
        tabIndex={-1}
        className="absolute top-[calc(50%-12svh)] left-1/2 hidden aspect-[16/10] w-[84vw] -translate-x-1/2 -translate-y-1/2 immersive:block lg:top-1/2 lg:left-[calc(50%+16vw)] lg:w-[min(46vw,760px)]"
      />
      <Reveal index={index} className="h-full immersive:h-auto immersive:w-full immersive:max-w-sm">
        <article className="glass flex h-full flex-col overflow-hidden">
          <div className="aspect-[16/10] w-full overflow-hidden immersive:hidden">
            {item.cover_url ? (
              <Image src={item.cover_url} alt={item.cover_alt ?? ''} width={800} height={500} sizes="(min-width: 1024px) 40vw, 90vw" className="size-full object-cover" />
            ) : (
              <Placeholder label={coverPlaceholder} ratio="16/10" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <p className="font-mono text-label text-muted-foreground">
              {nn(index + 1)} / {nn(total)}
            </p>
            <h3 className="font-display text-2xl italic">{item.title}</h3>
            <p className="text-muted-foreground">{[item.role, item.year].filter(Boolean).join(' · ')}</p>
            <p className="font-mono text-label uppercase text-brand-text">{item.category}</p>
            <ul className="flex flex-wrap gap-2">
              {item.skills.map((s) => (
                <li key={s.name} className={CHIP}>
                  {s.name}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
              {item.hasCaseStudy && <span className="rounded-pill border border-primary px-3 py-1 font-mono text-label text-brand-text">{t('caseStudy')}</span>}
              <Link
                href={href}
                className="ml-auto inline-flex items-center rounded-pill bg-primary px-4 py-2 font-mono text-label text-primary-foreground pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t('open')}
                <span className="sr-only"> {item.title}</span>
              </Link>
            </div>
          </div>
        </article>
      </Reveal>
    </li>
  )
}
