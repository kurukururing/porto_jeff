import { notFound } from 'next/navigation'

// Unmatched paths under a locale render [locale]/not-found.tsx.
export default function CatchAll() {
  notFound()
}

// Always 404s, so there is nothing to validate as an instant shell.
export const instant = false
