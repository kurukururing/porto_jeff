import { notFound } from 'next/navigation'

// Unmatched paths under a locale render [locale]/not-found.tsx.
export default function CatchAll() {
  notFound()
}
