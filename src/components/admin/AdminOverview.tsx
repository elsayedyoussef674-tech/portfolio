import { ArrowUpLeft, ArrowUpRight, FolderPlus, Plus, Upload, UserPen } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';

export type AdminSection =
  | 'overview'
  | 'projects'
  | 'categories'
  | 'skills'
  | 'certificates'
  | 'education'
  | 'profile'
  | 'media'
  | 'messages'
  | 'settings';

interface AdminOverviewProps {
  lang: LangMode;
  onNavigate: (section: AdminSection) => void;
}

const SAMPLE_MONTHLY_VISITS = [
  { label: 'Jul', value: 180 },
  { label: 'Aug', value: 245 },
  { label: 'Sep', value: 210 },
  { label: 'Oct', value: 320 },
  { label: 'Nov', value: 390 },
  { label: 'Dec', value: 465 },
];

export function AdminOverview({ lang, onNavigate }: AdminOverviewProps) {
  const { projects, categories, skills, certificates, activity, getCategoryLabel } = usePortfolio();
  const CornerArrow = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const publishedCount = projects.filter((p) => p.status === 'published').length;
  const draftCount = projects.filter((p) => p.status === 'draft').length;
  const maxVisit = Math.max(...SAMPLE_MONTHLY_VISITS.map((v) => v.value));

  const kpis = [
    { label: lang === 'en' ? 'Total Projects' : 'إجمالي المشاريع', value: projects.length },
    { label: lang === 'en' ? 'Published' : 'المنشورة', value: publishedCount },
    { label: lang === 'en' ? 'Draft Projects' : 'المسودات', value: draftCount },
    { label: lang === 'en' ? 'Total Skills' : 'إجمالي المهارات', value: skills.length },
    { label: lang === 'en' ? 'Certificates' : 'الشهادات', value: certificates.length },
    {
      label: lang === 'en' ? 'Visitors (Sample)' : 'الزوار (نموذجي)',
      value: '1,810',
    },
  ];

  const dynamicCategories = Array.from(
    new Set([
      ...categories.map((c) => c.name_en),
      ...projects.map((p) => p.category),
    ])
  );
  const categoryDistribution = dynamicCategories.map((cat) => ({
    cat,
    count: projects.filter((p) => p.category === cat).length,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Dashboard Overview' : 'نظرة عامة على لوحة التحكم'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)] mt-1">
            {lang === 'en'
              ? 'Manage portfolio content locally in preview mode. Sample metrics are labeled accordingly.'
              : 'إدارة محتوى البورتفوليو في وضع المعاينة المحلية. الأرقام التوضيحية موسومة كنموذجية.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Manage Projects' : 'إدارة المشاريع'}</span>
        </button>
      </div>

      {/* KPI Strip — Flat Hairline Grid (consistent dividers on all breakpoints) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 border border-[var(--ye-border)] bg-[var(--ye-border)] gap-px">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="p-5 space-y-1.5 bg-[var(--ye-surface)]"
          >
            <div className="text-[11.5px] font-medium text-[var(--ye-muted)] truncate">
              {item.label}
            </div>
            <div className="text-[26px] font-bold tabular-nums tracking-tight">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Analytics Row: Monthly Visits Bar Chart + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-bold">
                {lang === 'en' ? 'Portfolio Traffic Trend' : 'مؤشر الزيارات'}
              </h2>
              <p className="text-[12px] text-[var(--ye-muted)]">
                {lang === 'en'
                  ? 'Placeholder sample data · last 6 months'
                  : 'بيانات نموذجية توضيحية · آخر 6 أشهر'}
              </p>
            </div>
            <span className="text-[11px] font-medium text-[var(--ye-muted)]">
              {lang === 'en' ? 'Sample Data' : 'بيانات نموذجية'}
            </span>
          </div>

          <div className="h-[210px] flex items-end justify-between gap-3 sm:gap-5 pt-4 border-b border-[var(--ye-border)] pb-2">
            {SAMPLE_MONTHLY_VISITS.map((bar) => {
              const pct = Math.round((bar.value / maxVisit) * 100);
              return (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] text-[var(--ye-muted)] tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.value}
                  </span>
                  <div
                    className="w-full max-w-[44px] transition-all duration-300"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: 'var(--ye-accent)',
                      opacity: bar.label === 'Dec' ? 1 : 0.62,
                    }}
                  />
                  <span className="text-[11px] text-[var(--ye-muted)]">{bar.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-5">
          <h2 className="text-[15px] font-bold">
            {lang === 'en' ? 'Projects by Category' : 'المشاريع حسب التصنيف'}
          </h2>
          <div className="space-y-4">
            {categoryDistribution.map(({ cat, count }) => {
              const pct = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium">{getCategoryLabel(cat, lang)}</span>
                    <span className="text-[var(--ye-muted)] tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[var(--ye-bg)] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: 'var(--ye-accent)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[var(--ye-border)]">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ye-muted)] mb-3">
              {lang === 'en' ? 'Quick Actions' : 'إجراءات سريعة'}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: lang === 'en' ? 'Add Project' : 'مشروع جديد', icon: FolderPlus, target: 'projects' as AdminSection },
                { label: lang === 'en' ? 'Upload Media' : 'رفع ملف', icon: Upload, target: 'media' as AdminSection },
                { label: lang === 'en' ? 'Edit About' : 'تعديل التعريف', icon: UserPen, target: 'profile' as AdminSection },
                { label: lang === 'en' ? 'Add Skill' : 'إضافة مهارة', icon: Plus, target: 'skills' as AdminSection },
              ].map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onNavigate(action.target)}
                  className="flex items-center gap-2 px-3 py-2 text-[12px] font-medium bg-[var(--ye-bg)] border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
                >
                  <action.icon className="w-3.5 h-3.5 text-[var(--ye-accent)] shrink-0" />
                  <span className="truncate">{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Projects & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[var(--ye-surface)] border border-[var(--ye-border)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--ye-border)] flex items-center justify-between">
            <h2 className="text-[15px] font-bold">
              {lang === 'en' ? 'Recent Projects' : 'أحدث المشاريع'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-[12px] text-[var(--ye-accent)] hover:underline cursor-pointer"
            >
              <span>{lang === 'en' ? 'View all' : 'عرض الكل'}</span>
              <CornerArrow className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[var(--ye-border)]">
            {projects.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13px] text-[var(--ye-muted)]">
                {lang === 'en' ? 'No projects added yet.' : 'لا توجد مشاريع مضافة بعد.'}
              </div>
            ) : (
              projects.slice(0, 4).map((p) => (
                <div key={p.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.title[lang]}
                        className="w-12 h-8 object-cover shrink-0 bg-[#061014]"
                      />
                    ) : (
                      <div className="w-12 h-8 shrink-0 bg-[#061014]" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{p.title[lang]}</div>
                      <div className="text-[11.5px] text-[var(--ye-muted)] truncate">
                        {getCategoryLabel(p.category, lang)} · {p.year}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wide shrink-0 ${
                      p.status === 'published' ? 'text-[var(--ye-accent)]' : 'text-[var(--ye-muted)]'
                    }`}
                  >
                    {p.status === 'published'
                      ? lang === 'en'
                        ? 'Published'
                        : 'منشور'
                      : lang === 'en'
                        ? 'Draft'
                        : 'مسودة'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[var(--ye-surface)] border border-[var(--ye-border)]">
          <div className="px-6 py-4 border-b border-[var(--ye-border)]">
            <h2 className="text-[15px] font-bold">
              {lang === 'en' ? 'Recent Activity' : 'النشاط الأخير'}
            </h2>
          </div>
          <div className="divide-y divide-[var(--ye-border)]">
            {activity.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13px] text-[var(--ye-muted)]">
                {lang === 'en' ? 'No recent activity recorded.' : 'لا يوجد نشاط حديث.'}
              </div>
            ) : (
              activity.slice(0, 5).map((entry) => (
                <div key={entry.id} className="px-6 py-3.5 flex items-start justify-between gap-4 text-[13px]">
                  <div className="min-w-0">
                    <span className="font-medium text-[var(--ye-text)]">{entry.action[lang]}</span>
                    <div className="text-[12px] text-[var(--ye-muted)] truncate">{entry.target}</div>
                  </div>
                  <span className="text-[11px] text-[var(--ye-muted)] shrink-0">{entry.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
