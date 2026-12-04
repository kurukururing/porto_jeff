'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Placeholder } from './Placeholder'

type Props = {
  images: { src: string | null; alt: string }[]
  index: number | null
  onClose: () => void
}

export function Lightbox({ images, index, onClose }: Props) {
  const t = useTranslations('lightbox')
  const [cur, setCur] = useState(index ?? 0)
  const [prevIndex, setPrevIndex] = useState(index)
  if (index !== prevIndex) {
    setPrevIndex(index)
    if (index !== null) setCur(index)
  }
  // Radix only restores focus to a <DialogTrigger>; ours is opened by state, so remember it.
  const opener = useRef<HTMLElement | null>(null)
  const go = (d: number) => setCur((c) => (c + d + images.length) % images.length)
  const img = images[cur]
  return (
    <Dialog open={index !== null && !!img} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-3xl"
        showCloseButton={false}
        onOpenAutoFocus={() => {
          opener.current = document.activeElement as HTMLElement
        }}
        onCloseAutoFocus={() => opener.current?.focus()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1)
          if (e.key === 'ArrowRight') go(1)
        }}
      >
        <DialogTitle className="sr-only">{img?.alt}</DialogTitle>
        <DialogDescription className="sr-only">{`${cur + 1} / ${images.length}`}</DialogDescription>
        <DialogClose asChild>
          <Button variant="ghost" size="icon-sm" aria-label={t('close')} className="absolute top-2 right-2 z-10">
            <XIcon />
          </Button>
        </DialogClose>
        {img?.src ? (
          <Image src={img.src} alt={img.alt} width={1280} height={960} className="max-h-[80vh] w-full rounded-card object-contain" />
        ) : (
          <Placeholder label={img?.alt ?? ''} ratio="4/3" />
        )}
        {images.length > 1 && (
          <div className="flex justify-between">
            <Button variant="outline" size="icon" aria-label={t('prev')} onClick={() => go(-1)}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="outline" size="icon" aria-label={t('next')} onClick={() => go(1)}>
              <ChevronRightIcon />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
