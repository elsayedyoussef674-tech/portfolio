import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { LangMode, ThemeMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';

interface AdminSettingsProps {
  lang: LangMode;
}

export function AdminSettings({ lang }: AdminSettingsProps) {
  const { settings, updateSettings, resetAllSampleData } = usePortfolio();
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flashSaved = (isReset = false) => {
    setResetNotice(isReset);
    setSaved(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSaved(false), 2600);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!draft.siteTitle.trim()) {
      setError(lang === 'en' ? 'Site title is required.' : 'عنوان الموقع مطلوب.');
      return;
    }
    setIsSaving(true);
    try {
      await updateSettings({
        ...draft,
        siteTitle: draft.siteTitle.trim(),
        siteTagline: draft.siteTagline.trim(),
      });
      flashSaved(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-[820px]" noValidate>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Settings' : 'الإعدادات'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Site metadata, default preferences, and account placeholder settings.'
              : 'إعدادات الموقع واللغة الافتراضية والمظهر والبيانات الوصفية.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto disabled:opacity-60"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          {isSaving ? (lang === 'en' ? 'Saving...' : 'جارٍ الحفظ...') : (lang === 'en' ? 'Save Settings' : 'حفظ الإعدادات')}
        </button>
      </div>

      {error && (
        <div role="alert" className="px-4 py-3 text-[13px] text-rose-400 border border-rose-500/40 bg-rose-500/10">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 text-[13px] border border-[var(--ye-accent)]/50 bg-[var(--ye-accent)]/10 text-[var(--ye-accent)]">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {resetNotice
              ? lang === 'en'
                ? 'All sample data restored to defaults.'
                : 'تمت استعادة البيانات النموذجية الافتراضية.'
              : lang === 'en'
                ? 'Settings saved.'
                : 'تم حفظ الإعدادات.'}
          </span>
        </div>
      )}

      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-4">
        <h2 className="text-[15px] font-bold">
          {lang === 'en' ? 'Website Information' : 'معلومات الموقع'}
        </h2>
        <div className="space-y-1">
          <label className="text-[12px] text-[var(--ye-muted)]">Site Title</label>
          <input
            type="text"
            value={draft.siteTitle}
            onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
            className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[12px] text-[var(--ye-muted)]">Tagline</label>
          <input
            type="text"
            value={draft.siteTagline}
            onChange={(e) => setDraft({ ...draft, siteTagline: e.target.value })}
            className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Default Language</label>
            <select
              value={draft.defaultLanguage}
              onChange={(e) =>
                setDraft({ ...draft, defaultLanguage: e.target.value as LangMode })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            >
              <option value="en">English (LTR)</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Default Theme</label>
            <select
              value={draft.defaultTheme}
              onChange={(e) =>
                setDraft({ ...draft, defaultTheme: e.target.value as ThemeMode })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-4">
        <h2 className="text-[15px] font-bold">
          {lang === 'en' ? 'SEO Metadata' : 'بيانات محركات البحث (SEO)'}
        </h2>
        <div className="space-y-1">
          <label className="text-[12px] text-[var(--ye-muted)]">Meta Description</label>
          <textarea
            rows={3}
            value={draft.metaDescription}
            onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
            className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[12px] text-[var(--ye-muted)]">Meta Keywords</label>
          <input
            type="text"
            value={draft.metaKeywords}
            onChange={(e) => setDraft({ ...draft, metaKeywords: e.target.value })}
            className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
          />
        </div>
      </section>

      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-bold">
            {lang === 'en' ? 'Reset Preview Data' : 'إعادة تعيين بيانات المعاينة'}
          </h2>
          <p className="text-[12.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Restore original sample projects, skills, certificates, and profile text.'
              : 'استعادة المشاريع والمهارات والشهادات والنصوص الافتراضية.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetAllSampleData();
            flashSaved(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'Reset Data' : 'إعادة التعيين'}</span>
        </button>
      </section>
    </form>
  );
}
