import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { EducationItem } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';

interface AdminEducationProps {
  lang: LangMode;
}

export function AdminEducation({ lang }: AdminEducationProps) {
  const { education, upsertEducation, deleteEducation } = usePortfolio();
  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [courseInputEn, setCourseInputEn] = useState('');
  const [courseInputAr, setCourseInputAr] = useState('');

  const openEditor = (item?: EducationItem) => {
    const next: EducationItem = item ?? {
      id: `edu-${Date.now()}`,
      institution: { en: '', ar: '' },
      degree: { en: '', ar: '' },
      major: { en: '', ar: '' },
      startDate: '',
      endDate: '',
      location: { en: '', ar: '' },
      description: { en: '', ar: '' },
      coursework: { en: [], ar: [] },
      order: education.length + 1,
    };
    setEditing(next);
    setCourseInputEn(next.coursework.en.join(', '));
    setCourseInputAr(next.coursework.ar.join(', '));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.institution.en.trim()) return;
    upsertEducation({
      ...editing,
      coursework: {
        en: courseInputEn.split(',').map((s) => s.trim()).filter(Boolean),
        ar: courseInputAr.split(',').map((s) => s.trim()).filter(Boolean),
      },
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Education Management' : 'إدارة التعليم'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Manage academic history, degrees, majors, and coursework.'
              : 'إدارة السجل الأكاديمي والدرجات العلمية والتخصصات والمقررات.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Add Education' : 'إضافة سجل تعليم'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {[...education]
          .sort((a, b) => a.order - b.order)
          .map((item) => (
            <div
              key={item.id}
              className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-2 max-w-[68ch]">
                <div className="flex items-center gap-2 text-[12px] text-[var(--ye-accent)] font-semibold">
                  <span className="tabular-nums">#{item.order}</span>
                  <span>·</span>
                  <span>
                    {item.startDate} — {item.endDate}
                  </span>
                </div>
                <h2 className="text-[20px] font-bold">{item.institution[lang]}</h2>
                <p className="text-[14.5px] font-medium">
                  {item.degree[lang]} — {item.major[lang]}
                </p>
                <p className="text-[13.5px] text-[var(--ye-muted)] leading-relaxed">
                  {item.description[lang]}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditor(item)}
                  className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteEducation(item.id)}
                  className="p-2 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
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
            className="w-full max-w-[600px] max-h-[90vh] overflow-y-auto bg-[var(--ye-bg)] border border-[var(--ye-border)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold">
                {lang === 'en' ? 'Education Record' : 'سجل التعليم'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-[var(--ye-muted)]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Institution (EN) *</label>
                <input
                  type="text"
                  required
                  value={editing.institution.en}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      institution: { ...editing.institution, en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">الجامعة / المؤسسة (عربي)</label>
                <input
                  dir="rtl"
                  type="text"
                  value={editing.institution.ar}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      institution: { ...editing.institution, ar: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Degree (EN)</label>
                <input
                  type="text"
                  value={editing.degree.en}
                  onChange={(e) =>
                    setEditing({ ...editing, degree: { ...editing.degree, en: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Major (EN)</label>
                <input
                  type="text"
                  value={editing.major.en}
                  onChange={(e) =>
                    setEditing({ ...editing, major: { ...editing.major, en: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Start Date</label>
                <input
                  type="text"
                  value={editing.startDate}
                  onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">End Date</label>
                <input
                  type="text"
                  value={editing.endDate}
                  onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Order</label>
                <input
                  type="number"
                  min={1}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">Description (EN)</label>
              <textarea
                rows={3}
                value={editing.description.en}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">
                Coursework EN (comma separated)
              </label>
              <input
                type="text"
                value={courseInputEn}
                onChange={(e) => setCourseInputEn(e.target.value)}
                className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">
                المقررات بالعربية (مفصولة بفاصلة)
              </label>
              <input
                dir="rtl"
                type="text"
                value={courseInputAr}
                onChange={(e) => setCourseInputAr(e.target.value)}
                className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
              />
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
