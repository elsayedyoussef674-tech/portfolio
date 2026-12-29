import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { EducationItem } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isValidYearOrDateInput } from '../../utils/dates';

interface AdminEducationProps {
  lang: LangMode;
}

export function AdminEducation({ lang }: AdminEducationProps) {
  const { education, upsertEducation, deleteEducation } = usePortfolio();
  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [courseInputEn, setCourseInputEn] = useState('');
  const [courseInputAr, setCourseInputAr] = useState('');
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
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.institution.en.trim()) {
      setError(
        lang === 'en' ? 'Institution name (EN) is required.' : 'اسم المؤسسة التعليمية مطلوب.'
      );
      return;
    }
    if (!isValidYearOrDateInput(editing.startDate)) {
      setError(lang === 'en' ? 'Enter the start date as YYYY or YYYY-MM-DD.' : 'أدخل تاريخ البداية بصيغة YYYY أو YYYY-MM-DD.');
      return;
    }
    if (editing.endDate.trim() && editing.endDate !== 'Present' && !isValidYearOrDateInput(editing.endDate)) {
      setError(lang === 'en' ? 'Enter the end date as YYYY or YYYY-MM-DD.' : 'أدخل تاريخ النهاية بصيغة YYYY أو YYYY-MM-DD.');
      return;
    }
    setIsSaving(true);
    try {
      await upsertEducation({
      ...editing,
      institution: {
        en: editing.institution.en.trim(),
        ar: editing.institution.ar.trim() || editing.institution.en.trim(),
      },
      degree: {
        en: editing.degree.en.trim(),
        ar: editing.degree.ar.trim() || editing.degree.en.trim(),
      },
      major: {
        en: editing.major.en.trim(),
        ar: editing.major.ar.trim() || editing.major.en.trim(),
      },
      location: {
        en: editing.location.en.trim(),
        ar: editing.location.ar.trim() || editing.location.en.trim(),
      },
      description: {
        en: editing.description.en.trim(),
        ar: editing.description.ar.trim() || editing.description.en.trim(),
      },
      coursework: {
        en: courseInputEn.split(',').map((s) => s.trim()).filter(Boolean),
        ar: courseInputAr.split(',').map((s) => s.trim()).filter(Boolean),
      },
      });
      setEditing(null);
      setError('');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save education.');
    } finally {
      setIsSaving(false);
    }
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

      {education.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)]">
          {lang === 'en'
            ? 'No education records added yet.'
            : 'لا توجد سجلات تعليمية مضافة بعد.'}
        </div>
      ) : (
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
                  aria-label={lang === 'en' ? `Edit ${item.institution.en}` : `تعديل ${item.institution.ar}`}
                  onClick={() => openEditor(item)}
                  className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={lang === 'en' ? `Delete ${item.institution.en}` : `حذف ${item.institution.ar}`}
                  onClick={async () => {
                    try { await deleteEducation(item.id); setError(''); }
                    catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : 'Could not delete education.'); }
                  }}
                  className="p-2 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
      </div>
      )}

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
              <p role="alert" className="text-[12.5px] text-rose-400 border border-rose-500/40 bg-rose-500/10 px-3 py-2">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Institution (EN) *</label>
                <input
                  type="text"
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
                <label className="text-[12px] text-[var(--ye-muted)]">الدرجة العلمية (عربي)</label>
                <input
                  dir="rtl"
                  type="text"
                  value={editing.degree.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, degree: { ...editing.degree, ar: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">التخصص (عربي)</label>
                <input
                  dir="rtl"
                  type="text"
                  value={editing.major.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, major: { ...editing.major, ar: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Location (EN)</label>
                <input
                  type="text"
                  value={editing.location.en}
                  onChange={(e) =>
                    setEditing({ ...editing, location: { ...editing.location, en: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">الموقع (عربي)</label>
                <input
                  dir="rtl"
                  type="text"
                  value={editing.location.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, location: { ...editing.location, ar: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  onChange={(e) => setEditing({ ...editing, order: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <label className="text-[12px] text-[var(--ye-muted)]">الوصف (عربي)</label>
                <textarea
                  dir="rtl"
                  rows={3}
                  value={editing.description.ar}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      description: { ...editing.description, ar: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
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
