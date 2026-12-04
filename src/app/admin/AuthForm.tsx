'use client'

import { useActionState } from 'react'
import type { FormState } from './actions'

const input =
  'h-11 w-full rounded-input border border-border bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

type Field = { name: string; label: string; type: string; autoComplete: string }

export function AuthForm({ action, fields, submit, next }: { action: (s: FormState, f: FormData) => Promise<FormState>; fields: Field[]; submit: string; next?: string }) {
  const [state, formAction, pending] = useActionState(action, {})
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((f) => (
        <label key={f.name} className="flex flex-col gap-1.5 text-sm">
          {f.label}
          <input name={f.name} type={f.type} autoComplete={f.autoComplete} required className={input} />
        </label>
      ))}
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-sm text-success">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {submit}
      </button>
    </form>
  )
}
