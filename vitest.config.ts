import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// These suites need a live Supabase (local stack); skipped in CI where no keys exist.
const dbTests = ['tests/unit/content.test.ts', 'tests/unit/contact-action.test.ts', 'tests/unit/rate-limit.test.ts', 'supabase/tests/**']
const env = loadEnv('test', process.cwd(), '')

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/unit/**/*.test.ts', 'supabase/tests/**/*.test.ts'],
    environment: 'node',
    env,
    exclude: env.SUPABASE_SERVICE_ROLE_KEY ? [] : dbTests,
  },
})
