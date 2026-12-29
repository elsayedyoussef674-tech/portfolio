import { useState } from 'react';
import {
  BarChart3,
  BrainCircuit,
  Code2,
  Database,
  GitBranch,
  Github,
  LineChart,
  PieChart,
  Sigma,
  Sparkles,
  Table2,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  SKILL_CATEGORIES,
  SkillCategory,
} from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { SectionStatus } from './SectionStatus';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Code2,
  Terminal,
  Table2,
  Sigma,
  Database,
  LineChart,
  BarChart3,
  PieChart,
  BrainCircuit,
  Sparkles,
  GitBranch,
  Github,
  Wrench,
};

interface SkillsSectionProps {
  lang: LangMode;
}

export function SkillsSection({ lang }: SkillsSectionProps) {
  const { skills, loading, errors } = usePortfolio();
  const isRtl = lang === 'ar';
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'ALL'>('ALL');

  const visibleCategories =
    activeCategory === 'ALL'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat === activeCategory);

  return (
    <section
      id="skills"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="space-y-3 max-w-[600px]">
            <p
              className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ye-accent)' }}
            >
              {lang === 'en' ? 'Skills & Technologies' : 'المهارات والتقنيات'}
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
                ? 'Tools I work with across data, code, and AI.'
                : 'الأدوات والتقنيات التي أعمل بها في البيانات والبرمجة والذكاء الاصطناعي.'}
            </h2>
          </div>

          <p className="text-[14px] leading-[1.65] text-[var(--ye-muted)] max-w-[38ch]">
            {lang === 'en'
              ? 'Organized clearly by discipline — focused on real workflow fundamentals rather than arbitrary percentages.'
              : 'مرتبة بوضوح حسب التخصص — تركيز على الأساسيات العملية دون نسب مئوية تقديرية.'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-10 border-b border-[var(--ye-border)]">
          <button
            type="button"
            onClick={() => setActiveCategory('ALL')}
            className={`px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap rounded-full ${
              activeCategory === 'ALL'
                ? 'bg-[var(--ye-accent)] text-[var(--ye-accent-ink)]'
                : 'border border-[var(--ye-border)] text-[var(--ye-muted)] hover:text-[var(--ye-text)] hover:border-[var(--ye-accent)]'
            }`}
          >
            {lang === 'en' ? 'All Categories' : 'كل الفئات'}
          </button>
          {SKILL_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap rounded-full ${
                activeCategory === category
                  ? 'bg-[var(--ye-accent)] text-[var(--ye-accent-ink)]'
                  : 'border border-[var(--ye-border)] text-[var(--ye-muted)] hover:text-[var(--ye-text)] hover:border-[var(--ye-accent)]'
              }`}
            >
              {CATEGORY_LABELS[category][lang]}
            </button>
          ))}
        </div>

        {/* Editorial Divided Category Matrix (no repetitive card walls) */}
        {loading.skills || errors.skills ? (
          <div className="pt-8">
            <SectionStatus
              loading={loading.skills}
              error={errors.skills}
              lang={lang}
              resourceEn="skills"
              resourceAr="المهارات"
            />
          </div>
        ) : (
        <div className="divide-y divide-[var(--ye-border)]">
          {visibleCategories.map((category, idx) => {
            const catSkills = skills
              .filter((s) => s.category === category)
              .sort((a, b) => a.order - b.order);

            return (
              <div
                key={category}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start group"
              >
                <div className="lg:col-span-4 flex items-baseline gap-3">
                  <span
                    className="text-[12px] font-semibold tabular-nums"
                    style={{ color: 'var(--ye-accent)' }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-[18px] sm:text-[20px] font-bold tracking-tight">
                    {CATEGORY_LABELS[category][lang]}
                  </h3>
                </div>

                <div className="lg:col-span-8 flex flex-wrap gap-3">
                  {catSkills.length === 0 ? (
                    <span className="text-[13.5px] text-[var(--ye-muted)]">
                      {lang === 'en'
                        ? 'No skills listed in this category yet.'
                        : 'لا توجد مهارات مضافة في هذه الفئة بعد.'}
                    </span>
                  ) : (
                    catSkills.map((skill) => {
                      const Icon = ICON_MAP[skill.icon] ?? Code2;
                      return (
                        <div
                          key={skill.id}
                          className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <Icon
                            className="w-4 h-4 text-[var(--ye-accent)] shrink-0"
                            strokeWidth={1.75}
                          />
                          <span className="text-[13.5px] font-medium whitespace-nowrap">
                            {skill.name}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
