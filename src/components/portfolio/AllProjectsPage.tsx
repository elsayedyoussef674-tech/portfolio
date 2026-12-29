import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Github, Search } from 'lucide-react';
import { ProjectCategory } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl } from '../../utils/validation';
import { SectionStatus } from './SectionStatus';

interface AllProjectsPageProps {
  lang: LangMode;
  onBack: () => void;
  onViewProject: (projectId: string) => void;
}

export function AllProjectsPage({ lang, onBack, onViewProject }: AllProjectsPageProps) {
  const { projects, categories: apiCategories, loading, errors, getCategoryLabel } = usePortfolio();
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const CornerArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState(4);

  const published = useMemo(
    () => projects.filter((p) => p.status === 'published'),
    [projects]
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Set<string>([
          ...apiCategories.map((c) => c.name_en),
          ...published.map((p) => p.category),
        ])
      ),
    [apiCategories, published]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((p) => {
      const catMatch = category === 'ALL' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.en.toLowerCase().includes(q) ||
        p.title.ar.toLowerCase().includes(q) ||
        p.shortDescription.en.toLowerCase().includes(q) ||
        p.shortDescription.ar.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [published, query, category]);

  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="min-h-screen pt-[112px] pb-24 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors mb-8 cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'en' ? 'Back to Portfolio' : 'العودة إلى البورتفوليو'}</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[var(--ye-border)]">
          <div className="space-y-3 max-w-[640px]">
            <p
              className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ye-accent)' }}
            >
              {lang === 'en' ? 'Archive & Case Studies' : 'الأرشيف ودراسات الحالة'}
            </p>
            <h1
              className={`font-extrabold ${
                isRtl
                  ? 'text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.16]'
                  : 'text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.01] tracking-[-0.035em]'
              }`}
            >
              {lang === 'en' ? 'All Projects' : 'جميع المشاريع'}
            </h1>
            <p className="text-[15px] text-[var(--ye-muted)] leading-[1.65]">
              {lang === 'en'
                ? 'Browse published Data Science, Machine Learning, and visualization showcases. Draft projects stay hidden here and appear inside the Admin Dashboard.'
                : 'تصفح مشاريع علم البيانات وتعلّم الآلة وتصوّر البيانات المنشورة. تبقى المسودات مخفية هنا وتظهر داخل لوحة التحكم.'}
            </p>
          </div>

          <div className="relative w-full lg:w-[320px] shrink-0">
            <Search className="w-4 h-4 text-[var(--ye-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(4);
              }}
              aria-label={lang === 'en' ? 'Search projects by title or technology' : 'ابحث في المشاريع بالاسم أو التقنية'}
              placeholder={lang === 'en' ? 'Search title or technology...' : 'ابحث بالاسم أو التقنية...'}
              className="w-full ps-10 pe-4 py-3 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px] transition-colors"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-7">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setVisibleCount(4);
              }}
              className={`px-4 py-2 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === 'ALL'
                  ? 'bg-[var(--ye-accent)] text-[var(--ye-accent-ink)]'
                  : 'border border-[var(--ye-border)] text-[var(--ye-muted)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-text)]'
              }`}
            >
              {lang === 'en' ? 'All' : 'الكل'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(4);
                }}
                className={`px-4 py-2 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-[var(--ye-accent)] text-[var(--ye-accent-ink)]'
                    : 'border border-[var(--ye-border)] text-[var(--ye-muted)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-text)]'
                }`}
              >
                {getCategoryLabel(cat, lang)}
              </button>
            ))}
          </div>

          <span className="text-[12.5px] text-[var(--ye-muted)] tabular-nums">
            {filtered.length}{' '}
            {lang === 'en'
              ? filtered.length === 1
                ? 'project'
                : 'projects'
              : filtered.length === 1
                ? 'مشروع'
                : 'مشاريع'}
          </span>
        </div>

        {/* Editorial Grid */}
        {loading.projects || errors.projects ? (
          <SectionStatus
            loading={loading.projects}
            error={errors.projects}
            lang={lang}
            resourceEn="projects"
            resourceAr="المشاريع"
          />
        ) : shown.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[var(--ye-border)] space-y-3">
            <p className="text-[16px] font-semibold">
              {lang === 'en' ? 'No matching projects found.' : 'لم يتم العثور على مشاريع مطابقة.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('ALL');
              }}
              className="text-[13px] text-[var(--ye-accent)] hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Reset filters' : 'إعادة ضبط البحث'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
            {shown.map((project) => (
              <article key={project.id} className="group flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => onViewProject(project.id)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#061014] cursor-pointer"
                >
                  {project.image && (
                    <img
                      src={project.image}
                      alt={project.title[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  )}
                </button>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--ye-muted)]">
                    <span className="font-semibold text-[var(--ye-accent)]">
                      {getCategoryLabel(project.category, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                    {project.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{lang === 'en' ? 'Sample' : 'نموذجي'}</span>
                      </>
                    )}
                  </div>

                  <h2 className="text-[22px] font-bold tracking-tight leading-[1.2]">
                    <button
                      type="button"
                      onClick={() => onViewProject(project.id)}
                      className="text-start hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
                    >
                      {project.title[lang]}
                    </button>
                  </h2>

                  <p className="text-[14px] leading-[1.65] text-[var(--ye-muted)]">
                    {project.shortDescription[lang]}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--ye-muted)] pt-1">
                    {project.technologies.map((tech, idx) => (
                      <span key={tech} className="inline-flex items-center gap-2.5">
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onViewProject(project.id)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'View Case Study' : 'عرض الدراسة'}</span>
                      <CornerArrow className="w-4 h-4 text-[var(--ye-accent)]" />
                    </button>

                    {isSafeHttpUrl(project.githubUrl) && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] text-[var(--ye-muted)] hover:text-[var(--ye-text)] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {isSafeHttpUrl(project.liveDemoUrl) && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[13px] text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors"
                      >
                        <span>{lang === 'en' ? 'Live Demo' : 'معاينة'}</span>
                        <CornerArrow className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Pagination */}
        {visibleCount < filtered.length && (
          <div className="mt-16 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 4)}
              className="px-7 py-3 rounded-full text-[13px] font-semibold border border-[var(--ye-border)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Load More Projects' : 'عرض المزيد من المشاريع'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
