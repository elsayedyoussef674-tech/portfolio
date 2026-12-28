import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { LangMode, PORTRAIT_SRC, ROBOT_PORTRAIT_SRC, SITE_COPY, ThemeMode } from '../data/siteContent';
import { MagneticButton } from './MagneticButton';

interface ScrollPortalSectionProps {
  theme: ThemeMode;
  lang: LangMode;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function ScrollPortalSection({ theme, lang }: ScrollPortalSectionProps) {
  const copy = SITE_COPY[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 45, active: false });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setReducedMotion(true);
      setProgress(1);
      return;
    }

    const handleScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      setProgress(clamp01(-rect.top / total));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Phase 1 (0.00 -> 0.58): Aperture Portal + Kinetic Marquee + Human->Robot morph
  // Phase 2 (0.52 -> 0.72): Portal scales forward & dissolves away seamlessly
  // Phase 3 (0.58 -> 0.84): Next page (Manifesto Statement) emerges directly in place
  const portalFade = 1 - clamp01((progress - 0.5) / 0.2);
  const portalZoom = 0.88 + Math.min(progress, 0.72) * 0.24 + clamp01((progress - 0.5) / 0.25) * 0.2;
  const statementT = clamp01((progress - 0.56) / 0.24);
  // Smooth easeOutCubic curve for crisp editorial arrival
  const statementEase = 1 - Math.pow(1 - statementT, 3);
  const statementY = (1 - statementEase) * 42;
  const statementInteractive = statementEase > 0.45;

  const topShift = (progress - 0.3) * -620 * (isRtl ? -1 : 1);
  const bottomShift = (progress - 0.3) * 620 * (isRtl ? -1 : 1);
  const ringRotateA = progress * 150;
  const ringRotateB = progress * -110;
  const robotBlend = clamp01(Math.sin(clamp01(progress / 0.62) * Math.PI));
  const signatureOpacity = progress > 0.14 && progress < 0.52 ? 1 : 0;

  // Clean static accessible fallback for reduced-motion preference
  if (reducedMotion) {
    return (
      <section
        id="portal"
        className="relative py-28 px-6 bg-[var(--ye-bg)] text-[var(--ye-text)] border-t border-[var(--ye-border)]"
      >
        <div className="max-w-[1100px] mx-auto text-center space-y-6">
          <p className="text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[var(--ye-muted)]">
            {copy.manifesto.eyebrow}
          </p>
          <h2
            className={`font-extrabold ${
              isRtl
                ? 'text-[clamp(2.2rem,5.2vw,4.6rem)] leading-[1.16]'
                : 'text-[clamp(2.3rem,5.8vw,5.1rem)] leading-[0.98] tracking-[-0.035em]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            <span className="block">
              <span className="text-[var(--ye-text)]">{copy.manifesto.line1} </span>
              <span style={{ color: 'var(--ye-accent)' }}>{copy.manifesto.line1Accent}</span>
            </span>
            <span className="block mt-1">
              <span className="font-light text-[var(--ye-muted)]">{copy.manifesto.line2} </span>
              <span style={{ color: 'var(--ye-accent)' }}>{copy.manifesto.line2Accent}</span>
            </span>
          </h2>
          <p className="text-[15px] sm:text-[16.5px] leading-[1.7] text-[var(--ye-muted)] max-w-[56ch] mx-auto">
            {copy.manifesto.body}
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton href="#contact" className="rounded-full">
              <span
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-[13.5px] font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--ye-accent)',
                  color: 'var(--ye-accent-ink)',
                }}
              >
                <span>{copy.manifesto.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={2.2} />
              </span>
            </MagneticButton>
            <MagneticButton
              href="#about"
              className="px-7 py-3 rounded-full text-[13.5px] font-medium border border-[var(--ye-border)] text-[var(--ye-text)]"
            >
              {copy.manifesto.ctaSecondary}
            </MagneticButton>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="portal"
      ref={wrapperRef}
      className="relative h-[230vh] bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center border-t border-[var(--ye-border)]">
        {/* Shared Ambient Background Crosshairs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute top-[15%] left-[8%] text-[11px] text-[var(--ye-muted)]/30">+</div>
          <div className="absolute top-[15%] right-[8%] text-[11px] text-[var(--ye-muted)]/30">+</div>
          <div className="absolute bottom-[15%] left-[8%] text-[11px] text-[var(--ye-muted)]/30">+</div>
          <div className="absolute bottom-[15%] right-[8%] text-[11px] text-[var(--ye-muted)]/30">+</div>
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse 680px 380px at 50% 50%, rgba(0,214,192,0.12), transparent 74%)'
                : 'radial-gradient(ellipse 620px 340px at 50% 50%, rgba(0,169,149,0.1), transparent 74%)',
            }}
          />
        </div>

        {/* STAGE A: Aperture Portal & Kinetic Marquee Transition */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center will-change-transform"
          style={{
            opacity: portalFade,
            pointerEvents: portalFade > 0.25 ? 'auto' : 'none',
          }}
        >
          <p className="absolute top-[11%] sm:top-[12%] z-20 text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ye-muted)] text-center px-6">
            {copy.portal.eyebrow}
          </p>

          {/* Dual Opposite-Direction Kinetic Marquee Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 sm:gap-7 overflow-hidden select-none z-10"
          >
            <div
              className={`whitespace-nowrap font-extrabold text-[clamp(2.2rem,5.4vw,4.6rem)] leading-none ${
                isRtl ? 'tracking-normal' : 'tracking-[-0.03em]'
              }`}
              style={{
                transform: `translate3d(${topShift}px, 0, 0)`,
                color: 'var(--ye-accent)',
                opacity: 0.92,
              }}
            >
              {copy.portal.marqueeTop.repeat(4)}
            </div>

            <div
              className={`whitespace-nowrap font-extrabold text-[clamp(2.2rem,5.4vw,4.6rem)] leading-none ${
                isRtl ? 'tracking-normal' : 'tracking-[-0.03em]'
              }`}
              style={{
                transform: `translate3d(${bottomShift}px, 0, 0)`,
                color: 'var(--ye-text)',
                opacity: 0.94,
              }}
            >
              {copy.portal.marqueeBottom.repeat(4)}
            </div>
          </div>

          {/* Concentric Reticle Rings + Circular Portrait Aperture */}
          <div
            className="relative z-20 flex items-center justify-center will-change-transform"
            style={{ transform: `scale(${portalZoom})` }}
          >
            <div
              aria-hidden="true"
              className="absolute w-[310px] h-[310px] sm:w-[410px] sm:h-[410px] lg:w-[450px] lg:h-[450px] rounded-full border border-[var(--ye-accent)]/40"
              style={{ transform: `rotate(${ringRotateA}deg)` }}
            >
              <span
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: 'var(--ye-accent)' }}
              />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[var(--ye-text)]/60" />
            </div>

            <div
              aria-hidden="true"
              className="absolute w-[268px] h-[268px] sm:w-[356px] sm:h-[356px] lg:w-[392px] lg:h-[392px] rounded-full border border-dashed border-[var(--ye-muted)]/35"
              style={{ transform: `rotate(${ringRotateB}deg)` }}
            />

            <div
              ref={circleRef}
              onMouseMove={(e) => {
                if (!circleRef.current) return;
                const r = circleRef.current.getBoundingClientRect();
                setSpot({
                  x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
                  y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)),
                  active: true,
                });
              }}
              onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
              className="relative w-[248px] h-[248px] sm:w-[324px] sm:h-[324px] lg:w-[356px] lg:h-[356px] rounded-full overflow-hidden cursor-crosshair"
              style={{
                maskImage: 'radial-gradient(circle, #000 66%, rgba(0,0,0,0.85) 82%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(circle, #000 66%, rgba(0,0,0,0.85) 82%, transparent 100%)',
              }}
            >
              <img
                src={PORTRAIT_SRC}
                alt={copy.hero.portraitAlt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover object-[50%_18%] scale-[1.18] select-none pointer-events-none ${
                  isDark ? '' : 'brightness-[1.05]'
                }`}
                draggable={false}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ opacity: robotBlend }}
              >
                <img
                  src={ROBOT_PORTRAIT_SRC}
                  alt=""
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover object-[50%_18%] scale-[1.18] select-none pointer-events-none ${
                    isDark ? '' : 'brightness-[1.05]'
                  }`}
                  draggable={false}
                />
              </div>

              {spot.active && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    maskImage: `radial-gradient(circle 92px at ${spot.x}% ${spot.y}%, #000 0%, #000 58%, transparent 100%)`,
                    WebkitMaskImage: `radial-gradient(circle 92px at ${spot.x}% ${spot.y}%, #000 0%, #000 58%, transparent 100%)`,
                  }}
                >
                  <img
                    src={ROBOT_PORTRAIT_SRC}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-[50%_18%] scale-[1.18] select-none pointer-events-none ${
                      isDark ? '' : 'brightness-[1.05]'
                    }`}
                    draggable={false}
                  />
                </div>
              )}

              {/* Seamless outer rim vignette matching current theme background */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isDark
                    ? 'radial-gradient(circle at 50% 48%, transparent 48%, rgba(6,16,20,0.75) 95%)'
                    : 'radial-gradient(circle at 50% 48%, transparent 52%, rgba(255,255,255,0.82) 96%)',
                }}
              />

              <div
                className="absolute inset-x-0 bottom-8 sm:bottom-10 text-center transition-opacity duration-300 pointer-events-none"
                style={{ opacity: signatureOpacity }}
              >
                <span
                  className="text-[18px] sm:text-[22px] font-bold tracking-tight drop-shadow"
                  style={{ color: isDark ? '#00D6C0' : '#00A995' }}
                >
                  {copy.portal.centerTag}
                </span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-[9%] z-20 flex flex-col items-center gap-3 px-6">
            <div className="w-40 h-[2px] bg-[var(--ye-border)] overflow-hidden rounded-full">
              <div
                className="h-full"
                style={{
                  width: `${Math.round(clamp01(progress / 0.62) * 100)}%`,
                  backgroundColor: 'var(--ye-accent)',
                }}
              />
            </div>
            <p className="text-[11.5px] text-[var(--ye-muted)] text-center max-w-[44ch]">
              {copy.portal.caption}
            </p>
          </div>
        </div>

        {/* STAGE B: Next Page (Manifesto Statement) emerges directly in place when transition completes */}
        <div
          className="relative z-30 max-w-[1100px] mx-auto px-6 text-center space-y-6 will-change-transform"
          style={{
            opacity: statementEase,
            transform: `translate3d(0, ${statementY}px, 0) scale(${0.96 + statementEase * 0.04})`,
            pointerEvents: statementInteractive ? 'auto' : 'none',
          }}
        >
          <p className="text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[var(--ye-muted)]">
            {copy.manifesto.eyebrow}
          </p>

          <h2
            className={`font-extrabold ${
              isRtl
                ? 'text-[clamp(2.2rem,5.2vw,4.6rem)] leading-[1.16]'
                : 'text-[clamp(2.35rem,5.9vw,5.2rem)] leading-[0.98] tracking-[-0.035em]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            <span className="block">
              <span className="text-[var(--ye-text)]">{copy.manifesto.line1} </span>
              <span style={{ color: 'var(--ye-accent)' }}>{copy.manifesto.line1Accent}</span>
            </span>
            <span className="block mt-1">
              <span className="font-light text-[var(--ye-muted)]">{copy.manifesto.line2} </span>
              <span style={{ color: 'var(--ye-accent)' }}>{copy.manifesto.line2Accent}</span>
            </span>
          </h2>

          <p className="text-[15px] sm:text-[16.5px] leading-[1.7] text-[var(--ye-muted)] max-w-[56ch] mx-auto pt-1">
            {copy.manifesto.body}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton href="#contact" className="rounded-full">
              <span
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--ye-accent)',
                  color: 'var(--ye-accent-ink)',
                }}
              >
                <span>{copy.manifesto.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={2.2} />
              </span>
            </MagneticButton>
            <MagneticButton
              href="#about"
              className="px-7 py-3 rounded-full text-[13.5px] font-medium border border-[var(--ye-border)] text-[var(--ye-text)] hover:border-[var(--ye-accent)] transition-colors whitespace-nowrap"
            >
              {copy.manifesto.ctaSecondary}
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
