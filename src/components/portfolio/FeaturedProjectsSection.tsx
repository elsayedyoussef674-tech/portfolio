import { ArrowUpRight, ArrowUpLeft, ArrowRight, ArrowLeft, Github } from 'lucide-react';
import { ProjectItem } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl } from '../../utils/validation';
import { MagneticButton } from '../MagneticButton';
import { SectionStatus } from './SectionStatus';

interface FeaturedProjectsSectionProps {
  lang: LangMode;
  onViewProject: (projectId: string) => void;
  onViewAll: () => void;
}

export function FeaturedProjectsSection({
  lang,
  onViewProject,
  onViewAll,
}: FeaturedProjectsSectionProps) {
  const { projects, loading, errors, getCategoryLabel } = usePortfolio();
  const isRtl = lang === 'ar';
  const ArrowCorner = isRtl ? ArrowUpLeft : ArrowUpRight;
  const ArrowLine = isRtl ? ArrowLeft : ArrowRight;

  const featured = projects.filter((p) => p.featured && p.status === 'published');
  const lead = featured[0];
  const rest = featured.slice(1, 3);

  const renderMeta = (project: ProjectItem) => (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--ye-muted)]">
      <span style={{ color: 'var(--ye-accent)' }} className="font-semibold">
        {getCategoryLabel(project.category, lang)}
      </span>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">{project.year}</span>
      {project.isSample && (
        <>
          <span aria-hidden="true">·</span>
          <span>{lang === 'en' ? 'Sample Showcase' : 'عرض نموذجي'}</span>
        </>
      )}
    </div>
  );

  return (
    <section
      id="projects"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[var(--ye-surface)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-[620px]">
            <p
              className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ye-accent)' }}
            >
              {lang === 'en' ? 'Featured Projects' : 'مشاريع مختارة'}
            </p>
            <h2
              className={`font-extrabold ${
                isRtl
                  ? 'text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.2]'
                  : 'text-[clamp(2rem,4vw,3.3rem)] leading-[1.03] tracking-[-0.035em]'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {lang === 'en'
                ? 'Selected case studies in data and AI.'
                : 'مختارات من دراسات الحالة في البيانات والذكاء الاصطناعي.'}
            </h2>
          </div>

          <MagneticButton
            onClick={onViewAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold border border-[var(--ye-border)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{lang === 'en' ? 'All Projects' : 'جميع المشاريع'}</span>
            <ArrowLine className="w-4 h-4" strokeWidth={1.75} />
          </MagneticButton>
        </div>

        {loading.projects || errors.projects ? (
          <SectionStatus
            loading={loading.projects}
            error={errors.projects}
            lang={lang}
            resourceEn="projects"
            resourceAr="المشاريع"
          />
        ) : featured.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'No featured projects published yet. Mark a project as Featured in the Admin Dashboard.'
              : 'لا توجد مشاريع مميزة منشورة حالياً. يمكنك تمييز أي مشروع من لوحة التحكم.'}
          </div>
        ) : (
          <div className="space-y-16">
            {/* Lead Editorial Showcase — Wide Split Composition */}
            {lead && (
              <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center group">
                <button
                  type="button"
                  onClick={() => onViewProject(lead.id)}
                  className="lg:col-span-7 relative aspect-[16/10] w-full overflow-hidden bg-[#061014] cursor-pointer text-left"
                >
                  {lead.image && (
                    <img
                      src={lead.image}
                      alt={lead.title[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#061014]/55 via-transparent to-transparent opacity-75 group-hover:opacity-40 transition-opacity duration-500"
                  />
                </button>

                <div className="lg:col-span-5 space-y-5">
                  {renderMeta(lead)}

                  <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-[-0.025em] leading-[1.15]">
                    <button
                      type="button"
                      onClick={() => onViewProject(lead.id)}
                      className="text-start hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
                    >
                      {lead.title[lang]}
                    </button>
                  </h3>

                  <p className="text-[14.5px] leading-[1.7] text-[var(--ye-muted)]">
                    {lead.shortDescription[lang]}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--ye-muted)] pt-1 border-t border-[var(--ye-border)]">
                    {lead.technologies.map((tech, idx) => (
                      <span key={tech} className="inline-flex items-center gap-2.5">
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onViewProject(lead.id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--ye-accent)',
                        color: 'var(--ye-accent-ink)',
                      }}
                    >
                      <span>{lang === 'en' ? 'View Details' : 'عرض التفاصيل'}</span>
                      <ArrowCorner className="w-4 h-4" strokeWidth={2} />
                    </button>

                    {isSafeHttpUrl(lead.githubUrl) && (
                      <a
                        href={lead.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors whitespace-nowrap"
                      >
                        <Github className="w-4 h-4" strokeWidth={1.75} />
                        <span>GitHub</span>
                      </a>
                    )}

                    {isSafeHttpUrl(lead.liveDemoUrl) && (
                      <a
                        href={lead.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium underline underline-offset-4 hover:text-[var(--ye-accent)] transition-colors"
                      >
                        <span>{lang === 'en' ? 'Live Demo' : 'معاينة مباشرة'}</span>
                        <ArrowCorner className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Asymmetric Editorial Pair */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pt-12 border-t border-[var(--ye-border)]">
                {rest.map((project, idx) => (
                  <article
                    key={project.id}
                    className={`${
                      idx === 0 ? 'md:col-span-7' : 'md:col-span-5 md:mt-12'
                    } flex flex-col gap-5 group`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewProject(project.id)}
                      className={`relative w-full overflow-hidden bg-[#061014] cursor-pointer ${
                        idx === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      }`}
                    >
                      {project.image && (
                        <img
                          src={project.image}
                          alt={project.title[lang]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      )}
                    </button>

                    <div className="space-y-3">
                      {renderMeta(project)}

                      <h3 className="text-[22px] sm:text-[24px] font-bold tracking-tight leading-[1.2]">
                        <button
                          type="button"
                          onClick={() => onViewProject(project.id)}
                          className="text-start hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
                        >
                          {project.title[lang]}
                        </button>
                      </h3>

                      <p className="text-[14px] leading-[1.65] text-[var(--ye-muted)] max-w-[54ch]">
                        {project.shortDescription[lang]}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--ye-muted)]">
                        {project.technologies.map((tech, tIdx) => (
                          <span key={tech} className="inline-flex items-center gap-2">
                            {tIdx > 0 && <span aria-hidden="true">/</span>}
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-5 pt-2">
                        <button
                          type="button"
                          onClick={() => onViewProject(project.id)}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ye-text)] hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
                        >
                          <span>{lang === 'en' ? 'View Details' : 'عرض التفاصيل'}</span>
                          <ArrowCorner className="w-4 h-4 text-[var(--ye-accent)]" strokeWidth={2} />
                        </button>

                        {isSafeHttpUrl(project.githubUrl) && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-text)] transition-colors"
                          >
                            <Github className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>GitHub</span>
                          </a>
                        )}

                        {isSafeHttpUrl(project.liveDemoUrl) && (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors"
                          >
                            <span>{lang === 'en' ? 'Live Demo' : 'معاينة'}</span>
                            <ArrowCorner className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
