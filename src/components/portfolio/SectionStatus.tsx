import { AlertCircle, Loader2 } from 'lucide-react';
import { LangMode } from '../../data/siteContent';

interface SectionStatusProps {
  loading?: boolean;
  error?: string | null;
  lang: LangMode;
  resourceEn: string;
  resourceAr: string;
}

export function SectionStatus({
  loading,
  error,
  lang,
  resourceEn,
  resourceAr,
}: SectionStatusProps) {
  if (loading) {
    return (
      <div
        role="status"
        className="py-16 flex items-center justify-center gap-3 border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)] text-[14px]"
      >
        <Loader2 className="w-4 h-4 animate-spin text-[var(--ye-accent)]" />
        <span>
          {lang === 'en' ? `Loading ${resourceEn}...` : `جارٍ تحميل ${resourceAr}...`}
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="py-14 px-6 flex flex-col items-center justify-center text-center gap-2 border border-rose-500/40 bg-rose-500/10 text-rose-400 text-[14px]"
      >
        <AlertCircle className="w-5 h-5" />
        <p className="font-semibold">
          {lang === 'en'
            ? `Could not load ${resourceEn} from the server.`
            : `تعذر تحميل ${resourceAr} من السيرفر.`}
        </p>
        <p className="text-[12.5px] opacity-80">{error}</p>
      </div>
    );
  }

  return null;
}
