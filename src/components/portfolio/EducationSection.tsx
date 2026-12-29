import { GraduationCap, MapPin } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { SectionStatus } from './SectionStatus';

interface EducationSectionProps {
  lang: LangMode;
}

export function EducationSection({ lang }: EducationSectionProps) {
  const { education, loading, errors } = usePortfolio();
  const isRtl = lang === 'ar';
  const sorted = [...education].sort((a, b) => a.order - b.order);

  return (
    <section
      id="education"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="space-y-3 max-w-[620px] mb-14">
          <p
            className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ye-accent)' }}
          >
            {lang === 'en' ? 'Education' : 'التعليم'}
          </p>
          <h2
            className={`font-extrabold ${
              isRtl
                ? 'text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.2]'
                : 'text-[clamp(2rem,4vw,3.3rem)] leading-[1.03] tracking-[-0.035em]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {lang === 'en' ? 'Academic foundation.' : 'الأساس الأكاديمي.'}
          </h2>
        </div>

        {loading.education || errors.education ? (
          <SectionStatus
            loading={loading.education}
            error={errors.education}
            lang={lang}
            resourceEn="education records"
            resourceAr="سجلات التعليم"
          />
        ) : sorted.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'No education records added yet. Add records from the Admin Dashboard.'
              : 'لا توجد سجلات تعليمية حالياً. يمكنك إضافتها من لوحة التحكم.'}
          </div>
        ) : (
        <div className="divide-y divide-[var(--ye-border)] border-t border-[var(--ye-border)]">
          {sorted.map((item) => (
            <article
              key={item.id}
              className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-4 space-y-2.5">
                <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ye-accent)]">
                  <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
                  <span>
                    {item.startDate} — {item.endDate}
                  </span>
                </div>
                <h3 className="text-[22px] font-bold tracking-tight leading-[1.2]">
                  {item.institution[lang]}
                </h3>
                <div className="inline-flex items-center gap-1.5 text-[13px] text-[var(--ye-muted)]">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{item.location[lang]}</span>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-5">
                <div className="space-y-1">
                  <p className="text-[18px] font-semibold text-[var(--ye-text)]">
                    {item.degree[lang]}
                  </p>
                  <p className="text-[14.5px] font-medium" style={{ color: 'var(--ye-accent)' }}>
                    {lang === 'en' ? 'Major: ' : 'التخصص: '}
                    {item.major[lang]}
                  </p>
                </div>

                <p className="text-[14.5px] leading-[1.7] text-[var(--ye-muted)] max-w-[65ch]">
                  {item.description[lang]}
                </p>

                {item.coursework[lang].length > 0 && (
                  <div className="pt-4 border-t border-[var(--ye-border)]/70 space-y-2.5">
                    <h4 className="text-[11.5px] font-semibold tracking-[0.1em] uppercase text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Relevant Coursework' : 'مقررات دراسية ذات صلة'}
                    </h4>
                    <div className="flex flex-wrap gap-x-3 gap-y-2 text-[13px] text-[var(--ye-text)]/85">
                      {item.coursework[lang].map((course, idx) => (
                        <span key={course} className="inline-flex items-center gap-3">
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[var(--ye-accent)]">
                              ·
                            </span>
                          )}
                          <span>{course}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
