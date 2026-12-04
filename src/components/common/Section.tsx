import type { ReactNode } from 'react'
import { sectionMode } from '@/lib/section-visibility'
import { Placeholder } from './Placeholder'

type Props = {
  id: string
  label: string
  title: string
  isEmpty: boolean
  placeholder?: { label: string; ratio?: string }
  children?: ReactNode
}

export function Section({ id, label, title, isEmpty, placeholder, children }: Props) {
  const mode = sectionMode(isEmpty)
  if (mode === 'hidden') return null
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mx-auto max-w-[1120px] px-6 py-section">
        <p className="font-mono text-label uppercase text-brand-text">{label}</p>
        <h2 className="mt-4 font-display text-h2 italic">{title}</h2>
        <div className="mt-10">
          {mode === 'placeholder' ? (
            <Placeholder label={placeholder?.label ?? `[${title}]`} ratio={placeholder?.ratio} />
          ) : (
            children
          )}
        </div>
      </div>
    </section>
  )
}
