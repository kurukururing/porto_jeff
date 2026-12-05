import Link from 'next/link'
import { Suspense } from 'react'
import { signIn } from '../actions'
import { AuthForm } from '../AuthForm'
import { AuthShell } from '../AuthShell'

async function Form({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return (
    <AuthForm
      action={signIn}
      next={next}
      submit="Masuk"
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'username', placeholder: 'nama@domain.com' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
    />
  )
}

const link = 'rounded text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <AuthShell
      label="Admin · Masuk"
      title="Masuk admin"
      description="Khusus pemilik situs. Gunakan akun admin yang terdaftar."
      footer={
        <span className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/admin/reset" className={link}>
            Lupa password?
          </Link>
          <Link href="/id" className={link}>
            ← Kembali ke situs
          </Link>
        </span>
      }
    >
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  )
}
