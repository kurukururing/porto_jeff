'use client'

import { CircleAlert, CircleCheck, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { useActionState, useState } from 'react'
import type { FormState } from './actions'

const input =
  'h-12 w-full rounded-input border border-border bg-background/70 pr-3 pl-10 text-base transition-colors duration-150 ease-brand placeholder:text-muted-foreground/70 hover:border-muted-foreground/50 focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm'

type Field = { name: string; label: string; type: string; autoComplete: string; placeholder?: string }

function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      aria-label={shown ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      className="absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-input text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
    </button>
  )
}

export function AuthForm({ action, fields, submit, next }: { action: (s: FormState, f: FormData) => Promise<FormState>; fields: Field[]; submit: string; next?: string }) {
  const [state, formAction, pending] = useActionState(action, {})
  const [shown, setShown] = useState(false)
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((f) => {
        const secret = f.type === 'password'
        const Icon = secret ? Lock : Mail
        return (
          <div key={f.name} className="grid gap-1.5">
            <label htmlFor={`auth-${f.name}`} className="text-sm font-medium">
              {f.label}
            </label>
            <div className="relative">
              <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id={`auth-${f.name}`}
                name={f.name}
                type={secret && shown ? 'text' : f.type}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                required
                className={`${input} ${secret ? 'pr-12' : ''}`}
              />
              {secret && <PasswordToggle shown={shown} onToggle={() => setShown((v) => !v)} />}
            </div>
          </div>
        )
      })}
      {state.error && (
        <p role="alert" className="flex items-center gap-2 rounded-input border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="flex items-center gap-2 rounded-input border border-success/40 bg-success/10 px-3 py-2.5 text-sm text-foreground">
          <CircleCheck className="size-4 shrink-0 text-success" aria-hidden />
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-150 ease-brand hover:bg-primary/85 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {submit}
      </button>
    </form>
  )
}
