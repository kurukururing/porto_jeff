import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabase = supabaseUrl ? new URL(supabaseUrl) : null

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabase
      ? [
          {
            protocol: supabase.protocol.slice(0, -1) as 'http' | 'https',
            hostname: supabase.hostname,
            port: supabase.port,
            pathname: '/storage/v1/object/public/**',
          },
        ]
      : [],
    // Next blocks private IPs for the optimizer; only the local Supabase needs this.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
  cacheComponents: true,
  experimental: { globalNotFound: true },
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
