import { io } from 'next/cache'
import Link from 'next/link'
import { Suspense } from 'react'
import { requestPasswordReset, updatePassword } from '../actions'
import { AuthForm } from '../AuthForm'
import { AuthShell } from '../AuthShell'
import { createServerClient } from '@/lib/supabase/server'

async function Form() {
  await io()
  const supabase = await createServerClient()
  const { data } = await supabase.auth.getUser()
  // a session here means the recovery link was just exchanged
  return data.user ? (
    <AuthForm
      action={updatePassword}
      submit="Simpan password"
      fields={[{ name: 'password', label: 'Password baru', type: 'password', autoComplete: 'new-password' }]}
    />
  ) : (
    <AuthForm
      action={requestPasswordReset}
      submit="Kirim tautan reset"
      fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'username', placeholder: 'nama@domain.com' }]}
    />
  )
}

export default function ResetPage() {
  return (
    <AuthShell
      label="Admin · Pemulihan"
      title="Reset password"
      description="Masukkan email admin; tautan reset dikirim bila terdaftar. Password baru minimal 8 karakter."
      footer={
        <Link href="/admin/login" className="rounded text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          ← Kembali ke halaman masuk
        </Link>
      }
    >
      <Suspense>
        <Form />
      </Suspense>
    </AuthShell>
  )
}
