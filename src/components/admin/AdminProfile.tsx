import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl, isSafeImageSrc, isValidEmail, validateImageFile } from '../../utils/validation';

interface AdminProfileProps {
  lang: LangMode;
}

export function AdminProfile({ lang }: AdminProfileProps) {
  const { profile, profileLoaded, loading, errors, updateProfile } = usePortfolio();
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const timerRef = useRef<number | null>(null);

  const loadFailed = Boolean(errors.profile) || (!loading.profile && !profileLoaded);
  const isBlocked = loading.profile || loadFailed;

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isBlocked) {
      setError(
        errors.profile ||
          (lang === 'en'
            ? 'Profile data has not loaded from the server. Saving is disabled until loading succeeds.'
            : 'لم يتم تحميل بيانات الملف الشخصي من السيرفر. تم تعطيل الحفظ حتى ينجح التحميل.')
      );
      return;
    }
    if (!draft.fullName.en.trim()) {
      setError(lang === 'en' ? 'Full name (EN) is required.' : 'الاسم الكامل بالإنجليزية مطلوب.');
      return;
    }
    if (draft.email.trim() && !isValidEmail(draft.email)) {
      setError(lang === 'en' ? 'Please enter a valid email address.' : 'يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (draft.githubUrl.trim() && !isSafeHttpUrl(draft.githubUrl)) {
      setError(
        lang === 'en'
          ? 'GitHub URL must start with https:// or http://'
          : 'يجب أن يبدأ رابط GitHub بـ https:// أو http://'
      );
      return;
    }
    if (draft.linkedinUrl.trim() && !isSafeHttpUrl(draft.linkedinUrl)) {
      setError(
        lang === 'en'
          ? 'LinkedIn URL must start with https:// or http://'
          : 'يجب أن يبدأ رابط LinkedIn بـ https:// أو http://'
      );
      return;
    }
    if (draft.whatsappUrl.trim() && !isSafeHttpUrl(draft.whatsappUrl)) {
      setError(
        lang === 'en'
          ? 'WhatsApp URL must start with https:// or http:// (e.g. https://wa.me/20...)'
          : 'يجب أن يبدأ رابط واتساب بـ https:// أو http:// (مثال: https://wa.me/20...)'
      );
      return;
    }
    setIsSaving(true);
    try {
      await updateProfile(
        {
          ...draft,
          email: draft.email.trim(),
          githubUrl: draft.githubUrl.trim(),
          linkedinUrl: draft.linkedinUrl.trim(),
          whatsappUrl: draft.whatsappUrl.trim(),
        },
        imageFile
      );
      setImageFile(null);
      setSaved(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setSaved(false), 2600);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const err = validateImageFile(file, lang);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setImageFile(file);
    setDraft({ ...draft, profileImage: URL.createObjectURL(file) });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-[960px]" noValidate>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Profile & About Management' : 'إدارة الملف الشخصي والتعريف'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Edit English and Arabic copy shown in the About section, Contact section, and footer.'
              : 'تعديل النصوص العربية والإنجليزية المعروضة في أقسام عنّي والتواصل.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving || isBlocked}
          className="px-5 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          {isSaving ? (lang === 'en' ? 'Saving...' : 'جارٍ الحفظ...') : (lang === 'en' ? 'Save Changes' : 'حفظ التغييرات')}
        </button>
      </div>

      {loading.profile && (
        <div role="status" className="px-4 py-3 text-[13px] text-[var(--ye-muted)] border border-dashed border-[var(--ye-border)]">
          {lang === 'en' ? 'Loading profile data from the server...' : 'جارٍ تحميل بيانات الملف الشخصي من السيرفر...'}
        </div>
      )}

      {!loading.profile && loadFailed && (
        <div role="alert" className="px-4 py-3 text-[13px] text-rose-400 border border-rose-500/40 bg-rose-500/10">
          {lang === 'en'
            ? 'Could not load current profile data from the server. Saving is disabled to prevent overwriting saved values.'
            : 'تعذر تحميل بيانات الملف الشخصي الحالية من السيرفر. تم تعطيل الحفظ لتجنب استبدال القيم المحفوظة.'}
          {errors.profile ? ` (${errors.profile})` : ''}
        </div>
      )}

      {error && (
        <div role="alert" className="px-4 py-3 text-[13px] text-rose-400 border border-rose-500/40 bg-rose-500/10">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 text-[13px] border border-[var(--ye-accent)]/50 bg-[var(--ye-accent)]/10 text-[var(--ye-accent)]">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {lang === 'en'
              ? 'Profile & About content updated live across the portfolio.'
              : 'تم تحديث محتوى الملف الشخصي بنجاح.'}
          </span>
        </div>
      )}

      <fieldset disabled={isBlocked} className="space-y-8 disabled:opacity-70">
      {/* Identity & Photo */}
      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-5">
        <h2 className="text-[15px] font-bold">
          {lang === 'en' ? 'Identity & Portrait' : 'الهوية والصورة الشخصية'}
        </h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {isSafeImageSrc(draft.profileImage, { allowBlob: true }) && (
            <img
              src={draft.profileImage}
              alt="Profile preview"
              className="w-20 h-24 object-cover object-[50%_18%] bg-[#061014] border border-[var(--ye-border)]"
            />
          )}
          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer">
              <Upload className="w-4 h-4 text-[var(--ye-accent)]" />
              <span>{lang === 'en' ? 'Replace About Portrait' : 'تغيير صورة قسم عنّي'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhoto}
              />
            </label>
            <p className="text-[11px] text-[var(--ye-muted)]">
              {lang === 'en'
                ? 'JPG/PNG/WebP up to 5 MB; uploaded and stored on the server.'
                : 'JPG/PNG/WebP بحد أقصى 5 ميجابايت؛ يتم رفع الصورة وحفظها على الخادم.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Full Name (EN)</label>
            <input
              type="text"
              value={draft.fullName.en}
              onChange={(e) =>
                setDraft({ ...draft, fullName: { ...draft.fullName, en: e.target.value } })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">الاسم الكامل (عربي)</label>
            <input
              dir="rtl"
              type="text"
              value={draft.fullName.ar}
              onChange={(e) =>
                setDraft({ ...draft, fullName: { ...draft.fullName, ar: e.target.value } })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Title (EN)</label>
            <input
              type="text"
              value={draft.title.en}
              onChange={(e) =>
                setDraft({ ...draft, title: { ...draft.title, en: e.target.value } })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">المسمى (عربي)</label>
            <input
              dir="rtl"
              type="text"
              value={draft.title.ar}
              onChange={(e) =>
                setDraft({ ...draft, title: { ...draft.title, ar: e.target.value } })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
        </div>
      </section>

      {/* About Bilingual Copy */}
      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-5">
        <h2 className="text-[15px] font-bold">
          {lang === 'en' ? 'About Me Narrative' : 'محتوى قسم عنّي'}
        </h2>
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Hero Description (EN)</label>
            <input
              type="text"
              value={draft.heroDescription.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  heroDescription: { ...draft.heroDescription, en: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">About Headline (EN)</label>
              <textarea
                rows={2}
                value={draft.aboutHeadline.en}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    aboutHeadline: { ...draft.aboutHeadline, en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">عنوان قسم عنّي (عربي)</label>
              <textarea
                dir="rtl"
                rows={2}
                value={draft.aboutHeadline.ar}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    aboutHeadline: { ...draft.aboutHeadline, ar: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">About Intro (EN)</label>
            <textarea
              rows={3}
              value={draft.aboutIntro.en}
              onChange={(e) =>
                setDraft({ ...draft, aboutIntro: { ...draft.aboutIntro, en: e.target.value } })
              }
              className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">مقدمة عنّي (عربي)</label>
            <textarea
              dir="rtl"
              rows={3}
              value={draft.aboutIntro.ar}
              onChange={(e) =>
                setDraft({ ...draft, aboutIntro: { ...draft.aboutIntro, ar: e.target.value } })
              }
              className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">Academic Background (EN)</label>
              <textarea
                rows={3}
                value={draft.academicBackground.en}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    academicBackground: { ...draft.academicBackground, en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">الخلفية الأكاديمية (عربي)</label>
              <textarea
                dir="rtl"
                rows={3}
                value={draft.academicBackground.ar}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    academicBackground: { ...draft.academicBackground, ar: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">Interests (EN)</label>
              <textarea
                rows={3}
                value={draft.interests.en}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    interests: { ...draft.interests, en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">الاهتمامات (عربي)</label>
              <textarea
                dir="rtl"
                rows={3}
                value={draft.interests.ar}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    interests: { ...draft.interests, ar: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">Career Goals (EN)</label>
              <textarea
                rows={3}
                value={draft.careerGoals.en}
                onChange={(e) =>
                  setDraft({ ...draft, careerGoals: { ...draft.careerGoals, en: e.target.value } })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">الأهداف المهنية (عربي)</label>
              <textarea
                dir="rtl"
                rows={3}
                value={draft.careerGoals.ar}
                onChange={(e) =>
                  setDraft({ ...draft, careerGoals: { ...draft.careerGoals, ar: e.target.value } })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">Approach (EN)</label>
              <textarea
                rows={3}
                value={draft.approach.en}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    approach: { ...draft.approach, en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] text-[var(--ye-muted)]">منهجية العمل (عربي)</label>
              <textarea
                dir="rtl"
                rows={3}
                value={draft.approach.ar}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    approach: { ...draft.approach, ar: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Social */}
      <section className="bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-4">
        <h2 className="text-[15px] font-bold">
          {lang === 'en' ? 'Contact & Social Links' : 'بيانات التواصل والروابط'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">Email</label>
            <input
              type="email"
              dir="ltr"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">GitHub URL</label>
            <input
              type="url"
              dir="ltr"
              value={draft.githubUrl}
              onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">
              LinkedIn URL ({lang === 'en' ? 'leave blank if not ready' : 'اتركه فارغاً إن لم يُضف بعد'})
            </label>
            <input
              type="url"
              dir="ltr"
              value={draft.linkedinUrl}
              onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] text-[var(--ye-muted)]">
              {lang === 'en' ? 'WhatsApp URL' : 'رابط واتساب'} ({lang === 'en' ? 'leave blank if not ready' : 'اتركه فارغاً إن لم يُضف بعد'})
            </label>
            <input
              type="url"
              dir="ltr"
              value={draft.whatsappUrl}
              onChange={(e) => setDraft({ ...draft, whatsappUrl: e.target.value })}
              placeholder="https://wa.me/201XXXXXXXXX"
              className="w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] text-[13.5px]"
            />
          </div>
        </div>
      </section>
      </fieldset>
    </form>
  );
}
