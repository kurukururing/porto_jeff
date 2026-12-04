export function buildWhatsAppUrl(number: string | null | undefined, text: string): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null
}
