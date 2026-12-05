'use client'

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { addProjectImage, removeProjectImage, reorderProjectImages } from '@/app/admin/(dash)/projects/actions'
import { FieldError } from '@/components/admin/EntityForm'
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
    <div className="grid gap-5">
      {error && <FieldError>{error}</FieldError>}
      {images.length === 0 ? (
        <p className="rounded-input border border-dashed border-border p-4 text-center text-sm text-muted-foreground">Belum ada gambar galeri.</p>
      ) : (
        <ol className="grid gap-2">
          {images.map((img, i) => (
            <li key={img.id} className="flex items-center gap-3 rounded-input border border-border bg-background/60 p-2">
              <span aria-hidden className="w-5 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of a remote storage URL */}
              <img src={img.url} alt={img.alt} className="h-12 w-[4.5rem] shrink-0 rounded-[6px] object-cover" />
              <p className="min-w-0 flex-1 truncate text-sm">{img.alt}</p>
              <div className="flex shrink-0">
                <Button type="button" variant="ghost" size="icon-sm" disabled={pending || i === 0} onClick={() => move(i, -1)} aria-label={`Naikkan ${img.alt}`}>
                  <ArrowUp />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={pending || i === images.length - 1} onClick={() => move(i, 1)} aria-label={`Turunkan ${img.alt}`}>
                  <ArrowDown />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={pending} onClick={() => run(() => removeProjectImage(img.id))} aria-label={`Hapus gambar ${img.alt}`} className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="border-t border-border pt-5">
        <ImageUpload label="Gambar galeri" action={addProjectImage.bind(null, projectId)} />
      </div>
    </div>
  )
}
