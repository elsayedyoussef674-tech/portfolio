import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, ArrowDown, Github, Linkedin, Mail } from 'lucide-react';
import {
  LangMode,
  PORTRAIT_SRC,
  ROBOT_PORTRAIT_SRC,
  SITE_COPY,
  ThemeMode,
} from '../data/siteContent';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeHttpUrl } from '../utils/validation';
import { MagneticButton } from './MagneticButton';
import { SectionStatus } from './portfolio/SectionStatus';

interface HeroSectionProps {
  theme: ThemeMode;
  lang: LangMode;
}

export function HeroSection({ theme, lang }: HeroSectionProps) {
  const { profile, loading, errors } = usePortfolio();
  const copy = SITE_COPY[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';

  const heroRef = useRef<HTMLElement>(null);
  const portraitPlaneRef = useRef<HTMLDivElement>(null);

  // Smooth spring-interpolated pointer coordinates for weighted lens & subtle parallax
  const targetRef = useRef({ nx: 0, ny: 0, lx: 50, ly: 38, hovering: false });
  const currentRef = useRef({ nx: 0, ny: 0, lx: 50, ly: 38 });
  const [motion, setMotion] = useState({ nx: 0, ny: 0, lx: 50, ly: 38, hovering: false });
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastHover = false;
    const tick = () => {
      const t = targetRef.current;
      const c = currentRef.current;
      const dnx = t.nx - c.nx;
      const dny = t.ny - c.ny;
      const dlx = t.lx - c.lx;
      const dly = t.ly - c.ly;

      const moving =
        Math.abs(dnx) > 0.0006 ||
        Math.abs(dny) > 0.0006 ||
        Math.abs(dlx) > 0.02 ||
        Math.abs(dly) > 0.02 ||
        lastHover !== t.hovering;

      if (moving) {
        c.nx += dnx * 0.08;
        c.ny += dny * 0.08;
        c.lx += dlx * 0.16;
        c.ly += dly * 0.16;
        lastHover = t.hovering;

        setMotion({
          nx: c.nx,
          ny: c.ny,
          lx: c.lx,
          ly: c.ly,
          hovering: t.hovering,
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const h = window.innerHeight || 800;
      setScrollRatio(Math.max(0, Math.min(1, window.scrollY / h)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    if (!heroRef.current) return;
    const hr = heroRef.current.getBoundingClientRect();
    targetRef.current.nx = (clientX - hr.left) / hr.width - 0.5;
    targetRef.current.ny = (clientY - hr.top) / hr.height - 0.5;

    if (portraitPlaneRef.current) {
      const pr = portraitPlaneRef.current.getBoundingClientRect();
      targetRef.current.lx = Math.max(-10, Math.min(110, ((clientX - pr.left) / pr.width) * 100));
      targetRef.current.ly = Math.max(-10, Math.min(110, ((clientY - pr.top) / pr.height) * 100));
      targetRef.current.hovering =
        clientX >= pr.left - 24 &&
        clientX <= pr.right + 24 &&
        clientY >= pr.top - 24 &&
        clientY <= pr.bottom + 24;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    updatePointer(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches[0]) {
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleLeave = () => {
    targetRef.current.nx = 0;
    targetRef.current.ny = 0;
    targetRef.current.hovering = false;
  };

  const ArrowPrimary = isRtl ? ArrowLeft : ArrowRight;
  const scrollScale = 1 + scrollRatio * 0.08;
  const scrollTextY = scrollRatio * -34;
  const scrollOpacity = Math.max(0, 1 - scrollRatio * 1.3);

  // In Dark mode, blend exact photo studio tone (#02090B) into page on all 4 edges.
  // In Light mode, smoothly dissolve the portrait perimeter straight into #FFFFFF so there is zero hard block.
  const darkBase = '#02090B';
  const heroBg = isDark ? darkBase : '#FFFFFF';
  const planeMaskClass = isDark ? 'portrait-seamless-dark' : 'portrait-seamless-light';

  return (
    <section
      id="home"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => (targetRef.current.hovering = false)}
      className="relative min-h-screen w-full overflow-hidden flex items-end lg:items-center pt-[72px] transition-colors duration-300"
      style={{
        backgroundColor: heroBg,
        color: 'var(--ye-text)',
      }}
    >
      {/* FULL-BLEED UNIFIED PORTRAIT SCENE — Seamless part of the page in BOTH Dark and Light modes */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none">
        {/* Continuous atmospheric halo bridging the portrait directly into the page canvas */}
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse 68% 62% at 50% 46%, rgba(0, 214, 192, 0.16), #02090B 76%)'
              : isRtl
                ? 'radial-gradient(ellipse 56% 62% at 46% 48%, rgba(0, 169, 149, 0.16) 0%, rgba(232, 245, 243, 0.65) 44%, #FFFFFF 78%)'
                : 'radial-gradient(ellipse 56% 62% at 54% 48%, rgba(0, 169, 149, 0.16) 0%, rgba(232, 245, 243, 0.65) 44%, #FFFFFF 78%)',
          }}
        />

        {/* Shared Pixel-Aligned Portrait Plane (full-bleed behind typography on all screen sizes) */}
        <div
          ref={portraitPlaneRef}
          className={`absolute bottom-0 left-0 right-0 cursor-crosshair transition-transform duration-100 ease-out ${planeMaskClass} h-[90%] sm:h-[98%] lg:h-[104%] w-full max-w-none`}
          style={{
            transform: `translate3d(${motion.nx * 14}px, ${motion.ny * 8}px, 0) scale(${scrollScale})`,
            transformOrigin: 'center bottom',
          }}
        >
          {/* Base Human Portrait (image_fa7b524f.png) */}
          <img
            src={PORTRAIT_SRC}
            alt={copy.hero.portraitAlt}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-[50%_18%] select-none pointer-events-none transition-all duration-300 ${
              isDark ? '' : 'brightness-[1.05] contrast-[1.02] saturate-[0.96]'
            }`}
            draggable={false}
          />

          {/* Interactive Pixel-Aligned Robot Reveal Layer (image_a68e7a83.png) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            style={{
              maskImage: `radial-gradient(circle ${motion.hovering ? 140 : 100}px at ${motion.lx}% ${motion.ly}%, #000 0%, #000 56%, rgba(0,0,0,0.6) 74%, transparent 100%)`,
              WebkitMaskImage: `radial-gradient(circle ${motion.hovering ? 140 : 100}px at ${motion.lx}% ${motion.ly}%, #000 0%, #000 56%, rgba(0,0,0,0.6) 74%, transparent 100%)`,
              opacity: motion.hovering ? 1 : 0,
            }}
          >
            <img
              src={ROBOT_PORTRAIT_SRC}
              alt=""
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-[50%_18%] select-none pointer-events-none ${
                isDark ? '' : 'brightness-[1.05] contrast-[1.03]'
              }`}
              draggable={false}
            />
          </div>

          {/* Crisp Teal Cursor Lens Reticle following pointer over the portrait */}
          <div
            className="pointer-events-none absolute z-10 rounded-full border transition-opacity duration-200 hidden sm:block"
            style={{
              width: '210px',
              height: '210px',
              left: `calc(${motion.lx}% - 105px)`,
              top: `calc(${motion.ly}% - 105px)`,
              borderColor: isDark ? 'rgba(0, 214, 192, 0.72)' : 'rgba(0, 169, 149, 0.75)',
              opacity: motion.hovering ? 0.9 : 0,
              boxShadow: isDark
                ? '0 0 32px rgba(0, 214, 192, 0.22)'
                : '0 0 28px rgba(0, 169, 149, 0.18)',
            }}
          >
            <span className="absolute top-1/2 -left-2.5 w-3 h-px bg-[var(--ye-accent)]/85" />
            <span className="absolute top-1/2 -right-2.5 w-3 h-px bg-[var(--ye-accent)]/85" />
            <span className="absolute left-1/2 -top-2.5 h-3 w-px bg-[var(--ye-accent)]/85" />
            <span className="absolute left-1/2 -bottom-2.5 h-3 w-px bg-[var(--ye-accent)]/85" />
          </div>
        </div>
      </div>

      {/* Measured Edge & Reading Scrim — keeps text legible while keeping the portrait clearly visible behind it */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] hidden lg:block"
        style={{
          background: isDark
            ? isRtl
              ? 'linear-gradient(0deg, #02090B 0%, rgba(2,9,11,0.78) 28%, rgba(2,9,11,0.18) 60%, rgba(2,9,11,0.28) 100%), linear-gradient(270deg, rgba(2,9,11,0.58) 0%, rgba(2,9,11,0.22) 32%, transparent 58%)'
              : 'linear-gradient(0deg, #02090B 0%, rgba(2,9,11,0.78) 28%, rgba(2,9,11,0.18) 60%, rgba(2,9,11,0.28) 100%), linear-gradient(90deg, rgba(2,9,11,0.58) 0%, rgba(2,9,11,0.22) 32%, transparent 58%)'
            : isRtl
              ? 'linear-gradient(270deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 34%, rgba(255,255,255,0.14) 60%, transparent 80%)'
              : 'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 34%, rgba(255,255,255,0.14) 60%, transparent 80%)',
        }}
      />

      {/* Mobile 4-edge Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] lg:hidden"
        style={{
          background: isDark
            ? 'linear-gradient(0deg, #02090B 0%, rgba(2,9,11,0.88) 38%, rgba(2,9,11,0.3) 64%, rgba(2,9,11,0.36) 100%)'
            : 'linear-gradient(0deg, #FFFFFF 0%, rgba(255,255,255,0.94) 40%, rgba(255,255,255,0.28) 68%, rgba(255,255,255,0.5) 100%)',
        }}
      />

      {/* Top & Bottom Edge Feathers — guarantees zero horizontal seam anywhere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 z-[3]"
        style={{
          background: `linear-gradient(180deg, ${heroBg} 0%, transparent 100%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-[3]"
        style={{
          background: `linear-gradient(0deg, var(--ye-bg) 0%, transparent 100%)`,
        }}
      />

      {/* Subtle decorative teal dot matrix anchored on far outer corner */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-12 ${
          isRtl ? 'left-6 lg:left-10' : 'right-6 lg:right-10'
        } z-[4] hidden md:block w-[84px] h-[84px] teal-dot-matrix opacity-70`}
        style={{
          transform: `translate3d(${motion.nx * 12}px, ${motion.ny * 10}px, 0)`,
        }}
      />

      {/* FOREGROUND TYPOGRAPHY OVER THE UNIFIED SCENE */}
      <div
        className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-36 lg:pt-8 pb-12 sm:pb-14 lg:pb-16"
        style={{
          transform: `translate3d(${motion.nx * -6}px, ${scrollTextY}px, 0)`,
          opacity: scrollOpacity,
        }}
      >
        <div className="max-w-[560px] flex flex-col items-start">
          {loading.profile || errors.profile ? (
            <div className="w-full">
              <SectionStatus
                loading={loading.profile}
                error={errors.profile}
                lang={lang}
                resourceEn="profile"
                resourceAr="الملف الشخصي"
              />
            </div>
          ) : (
            <>
              <p
                className="animate-fade-up text-[18px] sm:text-[21px] font-medium tracking-tight mb-2"
                style={{ color: 'var(--ye-accent)', animationDelay: '0.05s' }}
              >
                {copy.hero.greeting}
              </p>

              <h1
                className={`font-extrabold select-none ${
                  isRtl
                    ? 'text-[clamp(3.1rem,6.4vw,5.4rem)] leading-[1.08]'
                    : 'text-[clamp(3.4rem,7vw,6.1rem)] leading-[0.92] tracking-[-0.04em]'
                }`}
              >
                <span
                  className="block animate-hero-reveal text-[var(--ye-text)]"
                  style={{ animationDelay: '0.12s' }}
                >
                  {copy.hero.firstName}
                </span>
                <span
                  className="block animate-hero-reveal"
                  style={{ color: 'var(--ye-accent)', animationDelay: '0.22s' }}
                >
                  {copy.hero.lastName}
                </span>
              </h1>

              <p
                className="animate-fade-up mt-4 sm:mt-5 text-[19px] sm:text-[24px] font-semibold tracking-tight text-[var(--ye-text)]"
                style={{ animationDelay: '0.32s' }}
              >
                {copy.hero.role}
              </p>

              <p
                className={`animate-fade-up mt-3 text-[14.5px] sm:text-[15.5px] leading-[1.65] max-w-[40ch] ${
                  isDark ? 'text-[#C2D0D0]' : 'text-[var(--ye-muted)]'
                }`}
                style={{ animationDelay: '0.4s' }}
              >
                {copy.hero.description}
              </p>

              {/* Dual Magnetic Pill CTAs */}
              <div
                className="animate-fade-up mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5"
                style={{ animationDelay: '0.48s' }}
              >
                <MagneticButton href="#portal" className="rounded-full">
                  <span
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-all duration-200 hover:brightness-105 shadow-sm"
                    style={{
                      backgroundColor: 'var(--ye-accent)',
                      color: 'var(--ye-accent-ink)',
                    }}
                  >
                    <span>{copy.hero.ctaPrimary}</span>
                    <ArrowPrimary className="w-4 h-4" strokeWidth={2.2} />
                  </span>
                </MagneticButton>

                <MagneticButton
                  href="#about"
                  className="gap-2 px-6 py-3 rounded-full text-[13.5px] font-medium border border-[var(--ye-border)] text-[var(--ye-text)] hover:border-[var(--ye-accent)] transition-colors whitespace-nowrap backdrop-blur-xs"
                >
                  <span>{copy.hero.ctaSecondary}</span>
                  <ArrowDown className="w-3.5 h-3.5" strokeWidth={2} />
                </MagneticButton>
              </div>

              {/* Circular Social Icon Row */}
              <div
                className="animate-fade-up mt-7 flex items-center gap-3"
                style={{ animationDelay: '0.56s' }}
              >
                {isSafeHttpUrl(profile.githubUrl) && (
                  <MagneticButton
                    href={profile.githubUrl}
                    external
                    ariaLabel="GitHub"
                    strength={0.3}
                    className="w-10 h-10 rounded-full border border-[var(--ye-border)] text-[var(--ye-text)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors backdrop-blur-xs"
                  >
                    <Github className="w-4 h-4" strokeWidth={1.75} />
                  </MagneticButton>
                )}
                {isSafeHttpUrl(profile.linkedinUrl) && (
                  <MagneticButton
                    href={profile.linkedinUrl}
                    external
                    ariaLabel="LinkedIn"
                    strength={0.3}
                    className="w-10 h-10 rounded-full border border-[var(--ye-border)] text-[var(--ye-text)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors backdrop-blur-xs"
                  >
                    <Linkedin className="w-4 h-4" strokeWidth={1.75} />
                  </MagneticButton>
                )}
                {profile.email.trim() && (
                  <MagneticButton
                    href={`mailto:${profile.email}`}
                    ariaLabel="Email Youssef Elsayed"
                    strength={0.3}
                    className="w-10 h-10 rounded-full border border-[var(--ye-border)] text-[var(--ye-text)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors backdrop-blur-xs"
                  >
                    <Mail className="w-4 h-4" strokeWidth={1.75} />
                  </MagneticButton>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Subtle Interactive Hint anchored at bottom center on Desktop */}
      <p
        className="hidden lg:block absolute bottom-5 left-1/2 -translate-x-1/2 z-20 text-[11px] tracking-wide text-[var(--ye-muted)]/80 whitespace-nowrap transition-opacity duration-300 pointer-events-none"
        style={{ opacity: motion.hovering ? 0 : 0.8 }}
      >
        {copy.hero.lensHint}
      </p>

      {/* Vertical Scroll Down Indicator on outer edge */}
      <a
        href="#portal"
        aria-label={copy.hero.scrollDown}
        className={`hidden md:flex absolute bottom-8 ${
          isRtl ? 'right-5 lg:right-8' : 'left-5 lg:left-8'
        } z-20 flex-col items-center gap-2.5 text-[10.5px] tracking-[0.14em] uppercase text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors`}
      >
        <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          {copy.hero.scrollDown}
        </span>
        <span className="w-px h-8 bg-[var(--ye-accent)]/60 animate-scroll-hint" />
        <ArrowDown className="w-3.5 h-3.5 text-[var(--ye-accent)] animate-scroll-hint" strokeWidth={1.75} />
      </a>
    </section>
  );
}
