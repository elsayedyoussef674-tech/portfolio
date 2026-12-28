import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  SKILL_CATEGORIES,
  SkillCategory,
  SkillItem,
} from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';

const ICON_OPTIONS = [
  'Code2',
  'Terminal',
  'Table2',
  'Sigma',
  'Database',
  'LineChart',
  'BarChart3',
  'PieChart',
  'BrainCircuit',
  'Sparkles',
  'GitBranch',
  'Github',
  'Wrench',
];

interface AdminSkillsProps {
  lang: LangMode;
}

export function AdminSkills({ lang }: AdminSkillsProps) {
  const { skills, upsertSkill, deleteSkill } = usePortfolio();
  const [editing, setEditing] = useState<SkillItem | null>(null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) {
      setError(lang === 'en' ? 'Skill name is required.' : 'اسم المهارة مطلوب.');
      return;
    }
    setIsSaving(true);
    try {
      await upsertSkill({ ...editing, name: editing.name.trim() });
      setEditing(null);
      setError('');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save skill.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Skills Management' : 'إدارة المهارات'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Organize skills by category and display order without proficiency percentages.'
              : 'تنظيم المهارات حسب الفئة وترتيب العرض بدون نسب مئوية.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `sk-${Date.now()}`,
              name: '',
              category: 'Data Analysis',
              icon: 'Code2',
              order: skills.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Add Skill' : 'إضافة مهارة'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {SKILL_CATEGORIES.map((category) => {
          const items = skills
            .filter((s) => s.category === category)
            .sort((a, b) => a.order - b.order);
          return (
            <div key={category} className="bg-[var(--ye-surface)] border border-[var(--ye-border)]">
              <div className="px-5 py-3.5 border-b border-[var(--ye-border)] flex items-center justify-between">
                <h2 className="text-[14.5px] font-bold">{CATEGORY_LABELS[category][lang]}</h2>
                <span className="text-[12px] text-[var(--ye-muted)] tabular-nums">
                  {items.length}
                </span>
              </div>
              <div className="divide-y divide-[var(--ye-border)]">
                {items.length === 0 ? (
                  <p className="px-5 py-6 text-[13px] text-[var(--ye-muted)]">
                    {lang === 'en' ? 'No skills added yet.' : 'لا توجد مهارات مضافة.'}
                  </p>
                ) : (
                  items.map((skill) => (
                    <div
                      key={skill.id}
                      className="px-5 py-3 flex items-center justify-between gap-3 text-[13.5px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[11px] font-mono text-[var(--ye-muted)] tabular-nums">
                          #{skill.order}
                        </span>
                        <span className="font-medium truncate">{skill.name}</span>
                        <span className="text-[11px] text-[var(--ye-muted)]">· {skill.icon}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          aria-label={lang === 'en' ? `Edit ${skill.name}` : `تعديل ${skill.name}`}
                          onClick={() => {
                            setEditing(skill);
                            setError('');
                          }}
                          className="p-1.5 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={lang === 'en' ? `Delete ${skill.name}` : `حذف ${skill.name}`}
                          onClick={async () => {
                            try {
                              await deleteSkill(skill.id);
                              setError('');
                            } catch (deleteError) {
                              setError(deleteError instanceof Error ? deleteError.message : 'Could not delete skill.');
                            }
                          }}
                          className="p-1.5 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] bg-[var(--ye-bg)] border border-[var(--ye-border)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold">
                {skills.some((s) => s.id === editing.id)
                  ? lang === 'en'
                    ? 'Edit Skill'
                    : 'تعديل مهارة'
                  : lang === 'en'
                    ? 'Add Skill'
                    : 'إضافة مهارة'}
              </h2>
              <button
                type="button"
                aria-label={lang === 'en' ? 'Close modal' : 'إغلاق'}
                onClick={() => setEditing(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5 text-[var(--ye-muted)]" />
              </button>
            </div>

            {error && (
              <p className="text-[12.5px] text-rose-400 border border-rose-500/40 bg-rose-500/10 px-3 py-2">
                {error}
              </p>
            )}

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">
                {lang === 'en' ? 'Skill Name' : 'اسم المهارة'}
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">
                {lang === 'en' ? 'Category' : 'الفئة'}
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as SkillCategory })
                }
                className="w-full px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">
                  {lang === 'en' ? 'Icon' : 'الأيقونة'}
                </label>
                <select
                  value={editing.icon}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">
                  {lang === 'en' ? 'Display Order' : 'الترتيب'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={editing.order}
                  onChange={(e) =>
                    setEditing({ ...editing, order: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-[13px] border border-[var(--ye-border)] cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 text-[13px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--ye-accent)',
                  color: 'var(--ye-accent-ink)',
                }}
              >
                {lang === 'en' ? 'Save' : 'حفظ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
