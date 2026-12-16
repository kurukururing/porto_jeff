'use client'

import { useActionState, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { submitContact, type ContactState } from '@/app/[locale]/actions/contact'
import { contactSchema } from '@/lib/schemas/contact'

const field = 'mt-2 w-full rounded-input border border-border bg-card px-4 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const FIELDS = ['name', 'email', 'message'] as const

export function ContactForm() {
  const t = useTranslations('sections.contact')
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: 'idle' })
  const [clientErrors, setClientErrors] = useState<Record<string, string[]> | null>(null)
  const failed = state.status === 'error' ? state : null
  const errors = clientErrors ?? failed?.fieldErrors ?? {}
  const values = failed?.values

  // Same schema as the server. Invalid: stop here (the action would reset the form); valid: let the action run.
  function validate(e: FormEvent<HTMLFormElement>) {
    const f = new FormData(e.currentTarget)
    const r = contactSchema.safeParse({ name: f.get('name'), email: f.get('email'), message: f.get('message'), website: '' })
    if (r.success) return setClientErrors(null)
    e.preventDefault()
    const fieldErrors = r.error.flatten().fieldErrors as Record<string, string[]>
    setClientErrors(fieldErrors)
    const first = FIELDS.find((n) => fieldErrors[n])
    ;(e.currentTarget.elements.namedItem(first ?? 'name') as HTMLElement).focus()
  }

  const props = (name: (typeof FIELDS)[number]) => ({
    name,
    defaultValue: values?.[name],
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const error = (name: (typeof FIELDS)[number]) =>
    errors[name] && (
      <span id={`${name}-error`} className="mt-1 block text-sm text-destructive">
        {t(`errors.${errors[name][0] as 'required'}`)}
      </span>
    )

  return (
    <div>
      {state.status === 'success' && (
        <p role="status" className="mb-5 rounded-card border border-border bg-card p-4 text-sm text-success">
          {t('success')}
        </p>
      )}
      {failed?.message && (
        <p role="alert" className="mb-5 rounded-card border border-border bg-card p-4 text-sm text-destructive">
          {t(failed.message === 'rate_limited' ? 'rateLimited' : 'serverError')}
        </p>
      )}
      <form key={state.status} action={action} onSubmit={validate} noValidate aria-busy={pending} className="grid gap-5">
        <label className="block text-sm font-medium">
          {t('name')}
          <input {...props('name')} autoComplete="name" className={`${field} h-12`} />
          {error('name')}
        </label>
        <label className="block text-sm font-medium">
          {t('emailField')}
          <input {...props('email')} type="email" autoComplete="email" className={`${field} h-12`} />
          {error('email')}
        </label>
        <label className="block text-sm font-medium">
          {t('message')}
          <textarea {...props('message')} rows={5} className={`${field} py-3`} />
          {error('message')}
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 w-fit items-center rounded-pill motion-safe:active:scale-[0.98] bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {pending ? t('sending') : t('send')}
        </button>
      </form>
    </div>
  )
}
