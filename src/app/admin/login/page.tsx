import Link from 'next/link'
import { Suspense } from 'react'
import { signIn } from '../actions'
import { AuthForm } from '../AuthForm'

async function Form({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return (
    <AuthForm
      action={signIn}
      next={next}
      submit="Masuk"
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
    />
  )
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-h2 italic">Masuk admin</h1>
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
      <Link href="/admin/reset" className="text-sm text-brand-text underline">
        Lupa password?
      </Link>
    </main>
  )
}
