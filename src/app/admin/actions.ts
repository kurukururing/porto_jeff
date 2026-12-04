'use server'

import { redirect } from 'next/navigation'
import { isAdminUser, safeNext } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

export type FormState = { error?: string; message?: string }

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  })
  if (error || !isAdminUser(data.user)) {
    if (!error) await supabase.auth.signOut({ scope: 'local' }) // valid account but not admin: same generic error
    return { error: 'Email atau password salah' }
  }
  redirect(safeNext(String(formData.get('next') ?? '') || null))
}

export async function signOut() {
  const supabase = await createServerClient()
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/admin/login')
}

// Always the same answer, whether or not the email exists (no user enumeration).
export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createServerClient()
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  await supabase.auth.resetPasswordForEmail(String(formData.get('email') ?? '').trim(), {
    redirectTo: `${site}/admin/reset/callback`,
  })
  return { message: 'Jika email terdaftar, tautan reset sudah dikirim.' }
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get('password') ?? '')
  if (password.length < 8) return { error: 'Password minimal 8 karakter' }
  const supabase = await createServerClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return { error: 'Sesi reset tidak valid. Minta tautan baru.' }
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: 'Gagal memperbarui password' }
  await supabase.auth.signOut()
  redirect('/admin/login')
}

