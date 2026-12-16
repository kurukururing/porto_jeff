import { getTranslations } from 'next-intl/server'
import { getProfile, type ProfileSocials } from '@/lib/content/profile'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { ContactForm } from './ContactForm'

const link = 'inline-flex items-center pointer-coarse:min-h-11 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export async function Contact() {
  const [t, ts, tw, profile] = await Promise.all([getTranslations('sections.contact'), getTranslations('scene'), getTranslations('whatsapp'), getProfile()])
  const wa = buildWhatsAppUrl(profile?.whatsapp, tw('greeting'))
  const socials = Object.entries((profile?.socials ?? {}) as ProfileSocials).filter(([, url]) => url)
  return (
    <section id="contact" data-scene="contact" data-label={ts('labels.contact')} className="relative isolate scroll-mt-24">
      <div className="mx-auto max-w-[1120px] px-6 py-section">
        <p data-anchor="text" data-text={ts('hello')} aria-hidden className="font-display italic leading-none text-[clamp(5rem,20vw,16rem)]">
          <span className="anchor-fallback transition-opacity duration-700 ready:opacity-0">{ts('hello')}</span>
        </p>
        <div className="glass mt-8 grid gap-12 p-6 sm:p-10 lg:grid-cols-2">
        <div>
          <p className="font-mono text-label uppercase text-brand-text">{t('label')}</p>
          <h2 className="mt-4 font-display text-hero italic">{t('title')}</h2>
          <p className="mt-4 max-w-prose text-muted-foreground">{t('lead')}</p>
          {profile?.email && (
            <p className="mt-6">
              <a href={`mailto:${profile.email}`} className={`${link} text-lg`}>
                {profile.email}
              </a>
            </p>
          )}
          {wa && (
            <p className="mt-3">
              <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp
              </a>
            </p>
          )}
          {socials.length > 0 && (
            <ul aria-label={t('socials')} className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={`${link} capitalize`}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {profile?.cv_url && (
            <a
              href={profile.cv_url}
              target="_blank"
              rel="noopener"
              download
              className="mt-6 inline-flex h-11 items-center rounded-pill border border-border px-6 text-sm font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t('cv')}
            </a>
          )}
        </div>
        <ContactForm />
        </div>
      </div>
    </section>
  )
}
