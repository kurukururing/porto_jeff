// Usage: npm run admin:create [-- email password]  (or ADMIN_EMAIL / ADMIN_PASSWORD env)
import { createClient } from '@supabase/supabase-js'

const [email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD] = process.argv.slice(2)
if (!email || !password) throw new Error('email and password required')

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const app_metadata = { role: 'admin' }

const { error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, app_metadata })
if (!error) console.log(`created admin ${email}`)
else if (error.code === 'email_exists') {
  // shortcut: scans first 1000 users, fine for a single-owner project
  const { data } = await sb.auth.admin.listUsers({ perPage: 1000 })
  const user = data.users.find((u) => u.email === email)
  const { error: e2 } = await sb.auth.admin.updateUserById(user.id, { app_metadata })
  if (e2) throw e2
  console.log(`updated admin ${email}`)
} else throw error
