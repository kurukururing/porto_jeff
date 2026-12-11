import { getFormatter, getTranslations } from 'next-intl/server'
import { Section } from '@/components/common/Section'
import { getCredentials } from '@/lib/content/credentials'
import { CredentialGrid } from './CredentialGrid'

export async function Credentials() {
  const [t, ts, format, items] = await Promise.all([getTranslations('sections.credentials'), getTranslations('scene.labels'), getFormatter(), getCredentials()])
  return (
    <Section id="credentials" label={t('label')} sceneLabel={ts('credentials')} title={t('title')} isEmpty={items.length === 0}>
      <CredentialGrid
        verifyLabel={t('verify')}
        placeholderLabel={t('imagePlaceholder')}
        items={items.map((c) => ({
          id: c.id,
          title: c.title,
          issuer: c.issuer,
          date: c.date ? format.dateTime(new Date(c.date), { month: 'short', year: 'numeric', timeZone: 'UTC' }) : null,
          src: c.image_url,
          alt: c.image_alt || c.title,
          verifyUrl: c.verify_url,
        }))}
      />
    </Section>
  )
}
