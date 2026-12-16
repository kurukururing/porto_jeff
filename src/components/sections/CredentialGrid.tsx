'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Lightbox } from '@/components/common/Lightbox'
import { Placeholder } from '@/components/common/Placeholder'

type Item = { id: string; title: string; issuer: string; date: string | null; src: string | null; alt: string; verifyUrl: string | null }

export function CredentialGrid({ items, verifyLabel, placeholderLabel }: { items: Item[]; verifyLabel: string; placeholderLabel: string }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <ul data-anchor="frames" className="grid gap-6 lg:grid-cols-3">
        {items.map((c, i) => (
          <li key={c.id} className="glass flex flex-col p-4">
            <button type="button" onClick={() => setOpen(i)} className="flex-1 rounded-input text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              <span data-frame className="block">
                {c.src ? (
                  <Image src={c.src} alt="" width={480} height={360} className="aspect-[4/3] w-full rounded-input object-cover" />
                ) : (
                  <Placeholder label={placeholderLabel} ratio="4/3" />
                )}
              </span>
              <span className="mt-4 block font-semibold">{c.title}</span>
              <span className="block text-muted-foreground">{c.issuer}</span>
              {c.date && <span className="block font-mono text-label text-muted-foreground">{c.date}</span>}
            </button>
            {c.verifyUrl && (
              <a href={c.verifyUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center text-brand-text underline underline-offset-4 pointer-coarse:min-h-11">
                {verifyLabel}
              </a>
            )}
          </li>
        ))}
      </ul>
      <Lightbox images={items.map((c) => ({ src: c.src, alt: c.alt }))} index={open} onClose={() => setOpen(null)} />
    </>
  )
}
