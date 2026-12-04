import { io } from 'next/cache'
import { Suspense } from 'react'
import { requestPasswordReset, updatePassword } from '../actions'
import { AuthForm } from '../AuthForm'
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
      fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'username' }]}
    />
  )
}

export default function ResetPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-h2 italic">Reset password</h1>
      <Suspense>
        <Form />
      </Suspense>
    </main>
  )
}
