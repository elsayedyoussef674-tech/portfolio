import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { CertificateItem } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { currentYear, isValidYearOrDateInput } from '../../utils/dates';
import { isSafeHttpUrl, validateImageFile } from '../../utils/validation';

interface AdminCertificatesProps {
  lang: LangMode;
}

export function AdminCertificates({ lang }: AdminCertificatesProps) {
  const { certificates, upsertCertificate, deleteCertificate } = usePortfolio();
  const [editing, setEditing] = useState<CertificateItem | null>(null);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    const err = validateImageFile(file, lang);
    if (err) {
      setError(err);
      return;
    }
    setImageFile(file);
    setEditing({ ...editing, image: URL.createObjectURL(file) });
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.en.trim() || !editing.organization.trim()) {
      setError(
        lang === 'en'
          ? 'Certificate name and organization are required.'
          : 'اسم الشهادة والجهة المانحة مطلوبان.'
      );
      return;
    }
    if (editing.issueDate.trim() && !isValidYearOrDateInput(editing.issueDate)) {
      setError(
        lang === 'en'
          ? 'Enter the issue date as YYYY or YYYY-MM-DD.'
          : 'أدخل تاريخ الإصدار بصيغة YYYY أو YYYY-MM-DD.'
      );
      return;
    }
    if (editing.verificationUrl.trim() && !isSafeHttpUrl(editing.verificationUrl)) {
      setError(
        lang === 'en'
          ? 'Verification URL must start with https:// or http://'
          : 'يجب أن يبدأ رابط التحقق بـ https:// أو http://'
      );
      return;
    }
    setIsSaving(true);
    try {
      await upsertCertificate({
        ...editing,
        organization: editing.organization.trim(),
        credentialId: editing.credentialId.trim(),
        verificationUrl: editing.verificationUrl.trim(),
        name: {
          en: editing.name.en.trim(),
          ar: editing.name.ar.trim() || editing.name.en.trim(),
        },
      }, imageFile);
      setEditing(null);
      setImageFile(null);
      setError('');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save certificate.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Certifications Management' : 'إدارة الشهادات'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Add, update, or remove verified certificates and credentials.'
              : 'إضافة وتعديل وحذف الشهادات والاعتمادات.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `cert-${Date.now()}`,
              name: { en: '', ar: '' },
              organization: '',
              description: { en: '', ar: '' },
              issueDate: currentYear(),
              credentialId: '',
              verificationUrl: '',
              image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
              isSample: false,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Add Certificate' : 'إضافة شهادة'}</span>
        </button>
      </div>

      {certificates.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)]">
          {lang === 'en'
            ? 'No certificates added yet. Click "Add Certificate" to create one.'
            : 'لا توجد شهادات مضافة حالياً. اضغط "إضافة شهادة" لإنشاء سجل جديد.'}
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <div
            key={cert.id}
            className="bg-[var(--ye-surface)] border border-[var(--ye-border)] flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/9] overflow-hidden bg-[#061014]">
                <img
                  src={cert.image}
                  alt={cert.name[lang]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-[12px] text-[var(--ye-muted)]">
                  <span>{cert.organization}</span>
                  <span className="tabular-nums">{cert.issueDate}</span>
                </div>
                <h2 className="text-[16px] font-bold leading-snug">{cert.name[lang]}</h2>
                {cert.description.en.trim() && (
                  <p className="text-[12px] text-[var(--ye-muted)] line-clamp-3">{cert.description[lang] || cert.description.en}</p>
                )}
                <p className="text-[12px] font-mono text-[var(--ye-muted)]">
                  {cert.credentialId || '—'}
                </p>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[var(--ye-border)] flex items-center justify-between gap-2">
              {isSafeHttpUrl(cert.verificationUrl) ? (
                <a
                  href={cert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ye-accent)] hover:underline"
                >
                  <span>{lang === 'en' ? 'Verify' : 'تحقق'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-[11.5px] text-[var(--ye-muted)]">
                  {lang === 'en' ? 'No link' : 'بدون رابط'}
                </span>
              )}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={lang === 'en' ? `Edit ${cert.name.en}` : `تعديل ${cert.name.ar}`}
                  onClick={() => {
                    setEditing(cert);
                    setError('');
                  }}
                  className="p-1.5 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={lang === 'en' ? `Delete ${cert.name.en}` : `حذف ${cert.name.ar}`}
                  onClick={async () => {
                    try { await deleteCertificate(cert.id); setError(''); }
                    catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : 'Could not delete certificate.'); }
                  }}
                  className="p-1.5 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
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
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-[var(--ye-bg)] border border-[var(--ye-border)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold">
                {certificates.some((c) => c.id === editing.id)
                  ? lang === 'en'
                    ? 'Edit Certificate'
                    : 'تعديل الشهادة'
                  : lang === 'en'
                    ? 'Add Certificate'
                    : 'إضافة شهادة'}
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

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <img
                src={editing.image}
                alt="Certificate preview"
                className="w-28 aspect-[16/10] object-cover border border-[var(--ye-border)] bg-[#061014] shrink-0"
              />
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer">
                  <Upload className="w-4 h-4 text-[var(--ye-accent)]" />
                  <span>{lang === 'en' ? 'Upload Image' : 'رفع صورة الشهادة'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImage}
                  />
                </label>
                <p className="text-[11px] text-[var(--ye-muted)]">
                  {lang === 'en'
                    ? 'JPG/PNG/WebP up to 5 MB; uploaded to the portfolio database.'
                    : 'JPG/PNG/WebP بحد أقصى 5 ميجابايت؛ يتم حفظها على الخادم.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Name (EN) *</label>
                <input
                  type="text"
                  value={editing.name.en}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })
                  }
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">الاسم (عربي)</label>
                <input
                  dir="rtl"
                  type="text"
                  value={editing.name.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, ar: e.target.value } })
                  }
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">
                  {lang === 'en' ? 'Issuing Organization *' : 'الجهة المانحة *'}
                </label>
                <input
                  type="text"
                  value={editing.organization}
                  onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">
                  {lang === 'en' ? 'Issue Date' : 'تاريخ الإصدار'}
                </label>
                <input
                  type="text"
                  value={editing.issueDate}
                  onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">{lang === 'en' ? 'Description (EN)' : 'الوصف (إنجليزي)'}</label>
              <textarea rows={3} value={editing.description.en} onChange={(e) => setEditing({ ...editing, description: { ...editing.description, en: e.target.value } })} className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] resize-y" />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">{lang === 'en' ? 'Description (AR)' : 'الوصف (عربي)'}</label>
              <textarea dir="rtl" rows={3} value={editing.description.ar} onChange={(e) => setEditing({ ...editing, description: { ...editing.description, ar: e.target.value } })} className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] resize-y" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Credential ID</label>
                <input
                  type="text"
                  value={editing.credentialId}
                  onChange={(e) => setEditing({ ...editing, credentialId: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px] font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[var(--ye-muted)]">Verification URL</label>
                <input
                  type="url"
                  dir="ltr"
                  value={editing.verificationUrl}
                  onChange={(e) => setEditing({ ...editing, verificationUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13.5px]"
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
