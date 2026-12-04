'use client'

import { useTranslations } from 'next-intl'

const field = 'mt-2 w-full rounded-input border border-border bg-card px-4 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

// Task 17 replaces onSubmit with the server action.
export function ContactForm() {
  const t = useTranslations('sections.contact')
  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-5">
      <label className="block text-sm font-medium">
        {t('name')}
        <input name="name" required autoComplete="name" className={`${field} h-12`} />
      </label>
      <label className="block text-sm font-medium">
        {t('emailField')}
        <input name="email" type="email" required autoComplete="email" className={`${field} h-12`} />
      </label>
      <label className="block text-sm font-medium">
        {t('message')}
        <textarea name="message" required minLength={10} maxLength={2000} rows={5} className={`${field} py-3`} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      <button
        type="submit"
        className="inline-flex h-11 w-fit items-center rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t('send')}
      </button>
    </form>
  )
}
