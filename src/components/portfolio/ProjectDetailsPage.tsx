import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Github, X } from 'lucide-react';
import { categoryLabel } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl, isSafeImageSrc } from '../../utils/validation';
import { SectionStatus } from './SectionStatus';

interface ProjectDetailsPageProps {
  projectId: string;
  lang: LangMode;
  onBack: () => void;
  onViewProject: (projectId: string) => void;
}

export function ProjectDetailsPage({
  projectId,
  lang,
  onBack,
  onViewProject,
}: ProjectDetailsPageProps) {
  const { projects, loading, errors } = usePortfolio();
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const CornerArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const project = projects.find(
    (p) => (p.id === projectId || p.slug === projectId) && p.status === 'published'
  );
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [projectId]);

  useEffect(() => {
    if (!lightboxImg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImg]);

  if (loading.projects || errors.projects) {
    return (
      <div className="min-h-screen pt-[128px] pb-24 px-6 bg-[var(--ye-bg)] text-[var(--ye-text)]">
        <div className="max-w-[760px] mx-auto">
          <SectionStatus
            loading={loading.projects}
            error={errors.projects}
            lang={lang}
            resourceEn="project details"
            resourceAr="تفاصيل المشروع"
          />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen pt-[128px] pb-24 px-6 bg-[var(--ye-bg)] text-[var(--ye-text)]">
        <div className="max-w-[760px] mx-auto text-center space-y-5">
          <h1 className="text-2xl font-bold">
            {lang === 'en' ? 'Project not found' : 'المشروع غير موجود'}
          </h1>
          <p className="text-[14px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'This project may have been removed or is currently saved as a draft.'
              : 'ربما تم حذف هذا المشروع أو أنه محفوظ حالياً كمسودة.'}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2.5 rounded-full text-[13px] font-semibold bg-[var(--ye-accent)] text-[var(--ye-accent-ink)] cursor-pointer"
          >
            {lang === 'en' ? 'Back to Projects' : 'العودة للمشاريع'}
          </button>
        </div>
      </div>
    );
  }

  const related = projects
    .filter((p) => p.id !== project.id && p.status === 'published')
    .slice(0, 2);

  const goals = project.goals[lang].filter(Boolean);
  const features = project.features[lang].filter(Boolean);
  const results = project.results[lang].filter(Boolean);
  const safeGallery = project.gallery.filter((url) =>
    isSafeImageSrc(url, { allowBlob: true })
  );
  const hasLeadImage = isSafeImageSrc(project.image, { allowBlob: true });

  return (
    <div className="min-h-screen pt-[108px] pb-28 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300">
      <div className="max-w-[1160px] mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors mb-10 cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'en' ? 'Back to Projects' : 'العودة إلى المشاريع'}</span>
        </button>

        {/* Storytelling Hero Header */}
        <header className="space-y-6 mb-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--ye-muted)]">
            <span className="font-semibold text-[var(--ye-accent)]">
              {categoryLabel(project.category, lang)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            {project.isSample && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {lang === 'en'
                    ? 'Sample Showcase (editable in Admin)'
                    : 'نموذج عرض (قابل للتعديل من لوحة التحكم)'}
                </span>
              </>
            )}
          </div>

          <h1
            className={`font-extrabold max-w-[18ch] ${
              isRtl
                ? 'text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.18]'
                : 'text-[clamp(2.3rem,4.8vw,4rem)] leading-[1.0] tracking-[-0.035em]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {project.title[lang]}
          </h1>

          <p className="text-[16.5px] sm:text-[18px] leading-[1.68] text-[var(--ye-muted)] max-w-[64ch]">
            {project.shortDescription[lang]}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            {isSafeHttpUrl(project.githubUrl) && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13px] font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--ye-accent)',
                  color: 'var(--ye-accent-ink)',
                }}
              >
                <Github className="w-4 h-4" />
                <span>{lang === 'en' ? 'GitHub Repository' : 'مستودع GitHub'}</span>
              </a>
            )}
            {isSafeHttpUrl(project.liveDemoUrl) && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors"
              >
                <span>{lang === 'en' ? 'Live Demo' : 'معاينة مباشرة'}</span>
                <CornerArrow className="w-4 h-4" />
              </a>
            )}
          </div>
        </header>

        {/* Lead Visual */}
        {hasLeadImage && (
          <button
            type="button"
            onClick={() => setLightboxImg(project.image)}
            className="relative aspect-[16/9] w-full overflow-hidden bg-[#061014] mb-16 cursor-zoom-in block"
          >
            <img
              src={project.image}
              alt={project.title[lang]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
        )}

        {/* Overview & Metadata Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[var(--ye-border)]">
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-[22px] font-bold tracking-tight">
              {lang === 'en' ? 'Overview' : 'نظرة عامة'}
            </h2>
            <p className="text-[15.5px] leading-[1.8] text-[var(--ye-muted)]">
              {project.fullDescription[lang]}
            </p>

            <div className="pt-6 space-y-4">
              <h3 className="text-[18px] font-bold">
                {lang === 'en' ? 'Problem Statement' : 'المشكلة المستهدفة'}
              </h3>
              <p className="text-[15px] leading-[1.75] text-[var(--ye-muted)]">
                {project.problemStatement[lang]}
              </p>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:border-s border-[var(--ye-border)] lg:ps-8">
            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ye-accent)]">
                {lang === 'en' ? 'Technologies Used' : 'التقنيات المستخدمة'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 text-[12.5px] bg-[var(--ye-surface)] border border-[var(--ye-border)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-[var(--ye-border)]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ye-accent)]">
                {lang === 'en' ? 'Category' : 'التصنيف'}
              </h3>
              <p className="text-[14px]">{categoryLabel(project.category, lang)}</p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-[var(--ye-border)]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ye-accent)]">
                {lang === 'en' ? 'Year' : 'السنة'}
              </h3>
              <p className="text-[14px] tabular-nums">{project.year}</p>
            </div>
          </aside>
        </section>

        {/* Goals & Key Features */}
        {(goals.length > 0 || features.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 py-16 border-b border-[var(--ye-border)]">
            {goals.length > 0 && (
              <div className="space-y-5">
                <h2 className="text-[20px] font-bold">
                  {lang === 'en' ? 'Project Goals' : 'أهداف المشروع'}
                </h2>
                <ul className="space-y-3 text-[14.5px] leading-[1.65] text-[var(--ye-muted)]">
                  {goals.map((goal, idx) => (
                    <li key={`${idx}-${goal}`} className="flex gap-3">
                      <span className="font-bold tabular-nums text-[var(--ye-accent)] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {features.length > 0 && (
              <div className="space-y-5">
                <h2 className="text-[20px] font-bold">
                  {lang === 'en' ? 'Key Features' : 'أبرز المميزات'}
                </h2>
                <ul className="space-y-3 text-[14.5px] leading-[1.65] text-[var(--ye-muted)]">
                  {features.map((feat, idx) => (
                    <li key={`${idx}-${feat}`} className="flex gap-3">
                      <span className="font-bold tabular-nums text-[var(--ye-accent)] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Implementation & Outcomes */}
        {(project.implementationDetails[lang].trim() || results.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 py-16 border-b border-[var(--ye-border)]">
            {project.implementationDetails[lang].trim() && (
              <div className="space-y-4">
                <h2 className="text-[20px] font-bold">
                  {lang === 'en' ? 'Implementation Details' : 'تفاصيل التنفيذ'}
                </h2>
                <p className="text-[14.5px] leading-[1.75] text-[var(--ye-muted)]">
                  {project.implementationDetails[lang]}
                </p>
              </div>
            )}

            {results.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-[20px] font-bold">
                  {lang === 'en' ? 'Results & Outcomes' : 'النتائج والمخرجات'}
                </h2>
                <ul className="space-y-3 text-[14.5px] leading-[1.7] text-[var(--ye-muted)]">
                  {results.map((res, idx) => (
                    <li key={`${idx}-${res}`} className="pb-3 border-b border-[var(--ye-border)]/70 last:border-b-0">
                      {res}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Screenshots Gallery */}
        {safeGallery.length > 0 && (
          <section className="py-16 border-b border-[var(--ye-border)] space-y-6">
            <h2 className="text-[20px] font-bold">
              {lang === 'en' ? 'Visual Gallery' : 'معرض الصور'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {safeGallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImg(imgUrl)}
                  className="aspect-[16/10] overflow-hidden bg-[#061014] cursor-zoom-in group"
                >
                  <img
                    src={imgUrl}
                    alt={`${project.title[lang]} preview ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Related Projects */}
        {related.length > 0 && (
          <section className="pt-16 space-y-8">
            <h2 className="text-[20px] font-bold">
              {lang === 'en' ? 'Related Projects' : 'مشاريع ذات صلة'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onViewProject(rel.id)}
                  className="group text-start space-y-3 cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#061014]">
                    <img
                      src={rel.image}
                      alt={rel.title[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="text-[12px] text-[var(--ye-accent)] font-semibold">
                    {categoryLabel(rel.category, lang)}
                  </div>
                  <h3 className="text-[19px] font-bold group-hover:text-[var(--ye-accent)] transition-colors">
                    {rel.title[lang]}
                  </h3>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Gallery Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Project image preview' : 'معاينة صورة المشروع'}
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label={lang === 'en' ? 'Close lightbox' : 'إغلاق المعاينة'}
            className="absolute top-5 end-5 p-2 text-white hover:text-[#00D6C0] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Project preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] object-contain"
          />
        </div>
      )}
    </div>
  );
}
