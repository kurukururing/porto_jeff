'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Lightbox } from '@/components/common/Lightbox'
import { Placeholder } from '@/components/common/Placeholder'

type Img = { src: string | null; alt: string }

export function Gallery({ images, placeholder }: { images: Img[]; placeholder: string }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {images.map((img, i) => (
          <li key={i} className={i === 0 ? 'sm:col-span-2' : undefined}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={img.alt}
              className="block aspect-[16/10] w-full overflow-hidden rounded-card border border-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {img.src ? (
                <Image src={img.src} alt="" width={1120} height={700} sizes="(min-width: 1120px) 1072px, 90vw" className="size-full object-cover" />
              ) : (
                <Placeholder label={placeholder} ratio="16/10" />
              )}
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={open} onClose={() => setOpen(null)} />
    </>
  )
}
