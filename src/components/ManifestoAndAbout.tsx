import { LangMode, ThemeMode } from '../data/siteContent';
import { usePortfolio } from '../context/PortfolioContext';

interface ManifestoAndAboutProps {
  theme: ThemeMode;
  lang: LangMode;
}

export function ManifestoAndAbout({ theme, lang }: ManifestoAndAboutProps) {
  const { profile } = usePortfolio();
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';

  const pillars = [
    {
      index: '01',
      title: lang === 'en' ? 'Academic Background' : 'الخلفية الأكاديمية',
      body: profile.academicBackground[lang],
    },
    {
      index: '02',
      title: lang === 'en' ? 'Professional Interests' : 'الاهتمامات المهنية',
      body: profile.interests[lang],
    },
    {
      index: '03',
      title: lang === 'en' ? 'Career Goals' : 'الأهداف المهنية',
      body: profile.careerGoals[lang],
    },
    {
      index: '04',
      title: lang === 'en' ? 'Problem-Solving Approach' : 'منهجية حل المشكلات',
      body: profile.approach[lang],
    },
  ];

  const accentColor = isDark ? '#007668' : '#00D6C0';
  const dividerColor = isDark ? 'rgba(6,16,20,0.14)' : 'rgba(255,255,255,0.14)';

  return (
    <section
      id="about"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 transition-colors duration-300"
      style={{
        backgroundColor: 'var(--ye-surface-alt)',
        color: 'var(--ye-text-alt)',
      }}
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Seamless Editorial Portrait — integrated directly into the About canvas with zero box border */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 relative flex items-center justify-center">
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
                src={profile.profileImage}
                alt={profile.fullName[lang]}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-[50%_20%] select-none pointer-events-none ${
                  isDark ? 'brightness-[1.05] contrast-[1.02]' : ''
                }`}
                draggable={false}
              />
            </div>
          </div>

          {/* Expanded Editorial About Content */}
          <div className="lg:col-span-7 flex flex-col gap-10 lg:pt-2">
            <div className="space-y-5">
              <p
                className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: accentColor }}
              >
                {lang === 'en' ? 'About Me' : 'عنّي'}
              </p>

              <h2
                className={`font-bold ${
                  isRtl
                    ? 'text-[clamp(1.85rem,3.4vw,2.8rem)] leading-[1.32]'
                    : 'text-[clamp(1.95rem,3.5vw,2.95rem)] leading-[1.1] tracking-[-0.03em]'
                }`}
                style={{ textWrap: 'balance' }}
              >
                {profile.aboutHeadline[lang]}
              </h2>

              <p className="text-[16px] leading-[1.75] opacity-85 max-w-[62ch]">
                {profile.aboutIntro[lang]}
              </p>
            </div>

            {/* Editorial Hairline Pillars (no boxy cards) */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 pt-9 border-t"
              style={{ borderColor: dividerColor }}
            >
              {pillars.map((item) => (
                <div key={item.index} className="space-y-2">
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className="text-[12px] font-bold tabular-nums"
                      style={{ color: accentColor }}
                    >
                      {item.index}
                    </span>
                    <h3 className="text-[16px] font-bold tracking-tight">{item.title}</h3>
                  </div>
                  <p className="text-[13.5px] leading-[1.68] opacity-78">{item.body}</p>
                </div>
              ))}
            </div>

            {/* Quiet Location & Focus Line */}
            <div
              className="pt-6 border-t flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] opacity-75"
              style={{ borderColor: dividerColor }}
            >
              <span>{profile.fullName[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.location[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'en' ? 'Open to Internships & Collaborations' : 'متاح لفرص التدريب والتعاون'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
