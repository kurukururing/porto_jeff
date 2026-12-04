import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!)

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: supabase.protocol.slice(0, -1) as 'http' | 'https',
        hostname: supabase.hostname,
        port: supabase.port,
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Next blocks private IPs for the optimizer; only the local Supabase needs this.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
  cacheComponents: true,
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
