import Image from 'next/image'
import { Reveal } from '@/components/effects/Reveal'
import { Placeholder } from '@/components/common/Placeholder'
import { Link } from '@/i18n/navigation'

export type CardItem = {
  slug: string
  type: 'fullstack' | 'uiux' | 'both'
  title_id: string
  title_en: string | null
  skills: { name: string }[]
  title: string
  summary: string
  category: string
  cover_url: string | null
  cover_alt: string | null
  featured: boolean
}

export function ProjectCard({ item, coverPlaceholder, index = 0 }: { item: CardItem; coverPlaceholder: string; index?: number }) {
  return (
    <li className={item.featured ? 'md:col-span-2' : undefined}>
      <Reveal index={index} className="h-full">
        <Link
          data-tilt
          href={`/projects/${item.slug}`}
          className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-card transition-colors duration-200 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            {item.cover_url ? (
              <Image
                src={item.cover_url}
                alt={item.cover_alt ?? ''}
                width={800}
                height={500}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="size-full object-cover transition-transform duration-300 ease-brand group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            ) : (
              <Placeholder label={coverPlaceholder} ratio="16/10" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <p className="font-mono text-label uppercase text-brand-text">{item.category}</p>
            <h3 className="font-display text-2xl italic">{item.title}</h3>
            <p className="line-clamp-2 text-muted-foreground">{item.summary}</p>
            <ul className="mt-auto flex flex-wrap gap-2 pt-2">
              {item.skills.map((s) => (
                <li key={s.name} className="rounded-pill border border-border px-3 py-1 font-mono text-label">
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        </Link>
      </Reveal>
    </li>
  )
}
