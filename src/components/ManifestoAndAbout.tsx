import { Github, Linkedin, Mail } from 'lucide-react';
import { CONTACT_EMAIL, LangMode, PORTRAIT_SRC, SITE_COPY, ThemeMode } from '../data/siteContent';
import { MagneticButton } from './MagneticButton';

interface ManifestoAndAboutProps {
  theme: ThemeMode;
  lang: LangMode;
}

export function ManifestoAndAbout({ theme, lang }: ManifestoAndAboutProps) {
  const copy = SITE_COPY[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';

  return (
    <>
      {/* Inverted Contrast Editorial About Section — rises directly after the portal/statement stage */}
      <section
        id="about"
        className="py-24 sm:py-28 px-6 sm:px-10 lg:px-16 transition-colors duration-300"
        style={{
          backgroundColor: 'var(--ye-surface-alt)',
          color: 'var(--ye-text-alt)',
        }}
      >
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Seamless Editorial Portrait — integrated directly into the About canvas with zero box border */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 scale-110"
                style={{
                  background: isDark
                    ? 'radial-gradient(ellipse 58% 60% at 50% 46%, rgba(0,169,149,0.14), transparent 72%)'
                    : 'radial-gradient(ellipse 58% 60% at 50% 46%, rgba(0,214,192,0.18), transparent 72%)',
                }}
              />
              <div className="relative aspect-[3/4] w-full max-w-[440px] portrait-about-mask">
                <img
                  src={PORTRAIT_SRC}
                  alt={copy.hero.portraitAlt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover object-[50%_20%] select-none pointer-events-none ${
                    isDark ? 'brightness-[1.05] contrast-[1.02]' : ''
                  }`}
                  draggable={false}
                />
              </div>
            </div>

            {/* Bio & Editorial Hierarchy */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8 lg:pt-2">
              <div className="space-y-5">
                <p
                  className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
                  style={{ color: isDark ? '#008f7e' : '#00D6C0' }}
                >
                  {copy.about.eyebrow}
                </p>

                <h2
                  className={`font-bold ${
                    isRtl
                      ? 'text-[clamp(1.8rem,3.4vw,2.75rem)] leading-[1.32]'
                      : 'text-[clamp(1.9rem,3.5vw,2.9rem)] leading-[1.12] tracking-[-0.03em]'
                  }`}
                  style={{ textWrap: 'balance' }}
                >
                  {copy.about.headlinePrefix}{' '}
                  <span style={{ color: isDark ? '#009684' : '#00D6C0' }}>
                    {copy.about.headlineAccent}
                  </span>{' '}
                  {copy.about.headlineSuffix}
                </h2>

                <div className="space-y-4 text-[15.5px] leading-[1.7] opacity-80 max-w-[60ch]">
                  <p>{copy.about.body1}</p>
                  <p>{copy.about.body2}</p>
                </div>
              </div>

              {/* Clean 2x2 Anchor Row for Projects / Skills / Certificates / Education */}
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7 pt-8 border-t"
                style={{
                  borderColor: isDark ? 'rgba(6,16,20,0.14)' : 'rgba(255,255,255,0.14)',
                }}
              >
                {copy.about.focusItems.map((item) => (
                  <div key={item.id} id={item.id} className="space-y-1.5 scroll-mt-24">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className="text-[12px] font-bold tabular-nums"
                        style={{ color: isDark ? '#009684' : '#00D6C0' }}
                      >
                        {item.index}
                      </span>
                      <h3 className="text-[17px] font-bold tracking-tight">{item.title}</h3>
                    </div>
                    <p className="text-[13.5px] leading-[1.6] opacity-75">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Contact Footer */}
      <footer
        id="contact"
        className="py-24 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
      >
        <div className="max-w-[1280px] mx-auto flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-[620px]">
              <p
                className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: 'var(--ye-accent)' }}
              >
                {copy.contact.eyebrow}
              </p>
              <h2
                className={`font-extrabold ${
                  isRtl
                    ? 'text-[clamp(2rem,4vw,3.3rem)] leading-[1.2]'
                    : 'text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.02] tracking-[-0.035em]'
                }`}
                style={{ textWrap: 'balance' }}
              >
                {copy.contact.heading}
              </h2>
              <p className="text-[15px] leading-[1.65] text-[var(--ye-muted)]">
                {copy.contact.subheading}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <MagneticButton href={`mailto:${CONTACT_EMAIL}`} className="rounded-full">
                <span
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--ye-accent)',
                    color: 'var(--ye-accent-ink)',
                  }}
                >
                  <Mail className="w-4 h-4" strokeWidth={2} />
                  <span>{copy.contact.emailCta}</span>
                </span>
              </MagneticButton>
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--ye-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--ye-muted)]">
            <span>{copy.contact.copyright}</span>

            <div className="flex items-center gap-5">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="hover:text-[var(--ye-accent)] transition-colors"
              >
                {CONTACT_EMAIL}
              </a>
              <a
                href="https://github.com"
                aria-label="GitHub"
                className="hover:text-[var(--ye-accent)] transition-colors"
              >
                <Github className="w-4 h-4" strokeWidth={1.75} />
              </a>
              <a
                href="https://linkedin.com"
                aria-label="LinkedIn"
                className="hover:text-[var(--ye-accent)] transition-colors"
              >
                <Linkedin className="w-4 h-4" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
