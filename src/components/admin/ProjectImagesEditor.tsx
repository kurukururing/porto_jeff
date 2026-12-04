'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { addProjectImage, removeProjectImage, reorderProjectImages } from '@/app/admin/(dash)/projects/actions'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { Button } from '@/components/ui/button'

type Img = { id: string; url: string; alt: string }

export function ProjectImagesEditor({ projectId, images }: { projectId: string; images: Img[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string>()

  function run(fn: () => ReturnType<typeof removeProjectImage>) {
    start(async () => {
      const r = await fn()
      if (r.ok) {
        setError(undefined)
        router.refresh()
      } else setError(r.formError)
    })
  }
  function move(i: number, d: -1 | 1) {
    const ids = images.map((x) => x.id)
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    run(() => reorderProjectImages(projectId, ids))
  }

  return (
    <div className="grid gap-4">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <ul className="grid gap-3">
        {images.map((img, i) => (
          <li key={img.id} className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-card p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of a remote storage URL */}
            <img src={img.url} alt={img.alt} className="h-16 w-24 rounded-input object-cover" />
            <p className="min-w-0 flex-1 truncate text-sm">{img.alt}</p>
            <Button type="button" variant="outline" size="sm" disabled={pending || i === 0} onClick={() => move(i, -1)} aria-label={`Naikkan ${img.alt}`}>
              Naik
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={pending || i === images.length - 1} onClick={() => move(i, 1)} aria-label={`Turunkan ${img.alt}`}>
              Turun
            </Button>
            <Button type="button" variant="destructive" size="sm" disabled={pending} onClick={() => run(() => removeProjectImage(img.id))} aria-label={`Hapus gambar ${img.alt}`}>
              Hapus
            </Button>
          </li>
        ))}
      </ul>
      <ImageUpload label="Gambar galeri" action={addProjectImage.bind(null, projectId)} />
    </div>
  )
}
