'use client'

import { MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'

// Hidden while the contact section is on screen so it never covers the send button.
export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const contact = document.getElementById('contact')
    if (!contact) return
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting))
    io.observe(contact)
    return () => io.disconnect()
  }, [])
  if (hidden) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed bottom-6 right-6 z-40 flex size-14 items-center justify-center rounded-pill bg-primary text-primary-foreground shadow-lg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <MessageCircle aria-hidden className="size-6" />
    </a>
  )
}
