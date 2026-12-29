import { useEffect, useState } from 'react';
import { Award, ExternalLink, X } from 'lucide-react';
import { CertificateItem } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl } from '../../utils/validation';
import { SectionStatus } from './SectionStatus';

interface CertificationsSectionProps {
  lang: LangMode;
}

export function CertificationsSection({ lang }: CertificationsSectionProps) {
  const { certificates, loading, errors } = usePortfolio();
  const isRtl = lang === 'ar';
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCert]);

  return (
    <section
      id="certificates"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[var(--ye-surface)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-[600px]">
            <p
              className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ye-accent)' }}
            >
              {lang === 'en' ? 'Certifications' : 'الشهادات'}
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
                ? 'Credentials & continuous learning.'
                : 'الشهادات ومسيرة التعلّم المستمر.'}
            </h2>
          </div>

          <p className="text-[13.5px] text-[var(--ye-muted)] max-w-[38ch]">
            {lang === 'en'
              ? 'Placeholder entries are shown for design preview and can be edited or removed in the Admin Dashboard.'
              : 'السجلات الحالية نموذجية لغرض التصميم، ويمكن تعديلها أو استبدالها من لوحة التحكم.'}
          </p>
        </div>

        {loading.certificates || errors.certificates ? (
          <SectionStatus
            loading={loading.certificates}
            error={errors.certificates}
            lang={lang}
            resourceEn="certificates"
            resourceAr="الشهادات"
          />
        ) : certificates.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'No certificates added yet. Add credentials from the Admin Dashboard.'
              : 'لا توجد شهادات مضافة حالياً. يمكنك إضافتها من لوحة التحكم.'}
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {certificates.map((cert) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => setActiveCert(cert)}
              className="group text-start flex flex-col gap-4 border-b border-[var(--ye-border)] pb-6 hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061014]">
                <img
                  src={cert.image}
                  alt={cert.name[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-[#061014]/25 group-hover:bg-transparent transition-colors" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ye-muted)]">
                  <span className="truncate">{cert.organization}</span>
                  <span className="tabular-nums shrink-0">{cert.issueDate}</span>
                </div>

                <h3 className="text-[17px] font-bold leading-[1.3] group-hover:text-[var(--ye-accent)] transition-colors">
                  {cert.name[lang]}
                </h3>

                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ye-muted)]">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Award className="w-3.5 h-3.5 text-[var(--ye-accent)] shrink-0" />
                    <span className="truncate font-mono">{cert.credentialId || '—'}</span>
                  </span>
                  {cert.isSample && (
                    <span className="text-[11px] text-[var(--ye-muted)] shrink-0">
                      {lang === 'en' ? 'Sample' : 'نموذجي'}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
        )}
      </div>

      {/* Certificate Detail Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.name[lang]}
          onClick={() => setActiveCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] bg-[var(--ye-bg)] border border-[var(--ye-border)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--ye-border)]">
              <span className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[var(--ye-accent)]">
                {lang === 'en' ? 'Certificate Preview' : 'معاينة الشهادة'}
              </span>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close"
                className="p-1 text-[var(--ye-muted)] hover:text-[var(--ye-text)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full overflow-hidden bg-[#061014]">
              <img
                src={activeCert.image}
                alt={activeCert.name[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-[22px] font-bold">{activeCert.name[lang]}</h3>
                <p className="text-[14px] text-[var(--ye-muted)]">
                  {activeCert.organization} · {activeCert.issueDate}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--ye-border)] text-[13px]">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[var(--ye-muted)]">
                    {lang === 'en' ? 'Credential ID' : 'رقم الشهادة'}
                  </span>
                  <span className="font-mono font-medium">{activeCert.credentialId || '—'}</span>
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[var(--ye-muted)]">
                    {lang === 'en' ? 'Verification' : 'التحقق'}
                  </span>
                  {isSafeHttpUrl(activeCert.verificationUrl) ? (
                    <a
                      href={activeCert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[var(--ye-accent)] hover:underline"
                    >
                      <span>{lang === 'en' ? 'Verify Credential' : 'تحقق من الشهادة'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-[var(--ye-muted)]">
                      {lang === 'en' ? 'No verification link added yet' : 'لم يُضف رابط تحقق بعد'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
