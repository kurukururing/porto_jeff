import type { CSSProperties, ReactNode } from 'react'
import { Reveal } from '@/components/effects/Reveal'
import { sectionMode } from '@/lib/section-visibility'
import { Placeholder } from './Placeholder'

type Props = {
  id: string
  label: string
  /** Translated scene name shown by the navbar indicator. */
  sceneLabel: string
  title: string
  isEmpty: boolean
  placeholder?: { label: string; ratio?: string }
  children?: ReactNode
}

export function Section({ id, label, sceneLabel, title, isEmpty, placeholder, children }: Props) {
  const mode = sectionMode(isEmpty)
  if (mode === 'hidden') return null
  return (
    <section id={id} data-scene={id} data-label={sceneLabel} className="scroll-mt-24">
      <div className="mx-auto max-w-[1120px] px-6 py-section">
        <p className="font-mono text-label uppercase text-brand-text">{label}</p>
        <Reveal words className="mt-4">
          <h2 className="font-display text-h2 italic">
            {title.split(' ').map((w, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <span className="word" style={{ '--i': Math.min(i, 8) } as CSSProperties}>{w}</span>
              </span>
            ))}
          </h2>
        </Reveal>
        <div className="mt-10">
          {mode === 'placeholder' ? (
            <Placeholder label={placeholder?.label ?? `[${title}]`} compact />
          ) : (
            children
          )}
        </div>
      </div>
    </section>
  )
}
