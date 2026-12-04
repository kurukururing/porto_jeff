export function getClientIp(headers: Headers): string {
  return (
    headers.get('x-nf-client-connection-ip')?.trim() ||
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}
