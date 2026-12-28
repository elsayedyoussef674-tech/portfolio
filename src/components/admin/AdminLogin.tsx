import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { LangMode, ThemeMode } from '../../data/siteContent';

interface AdminLoginProps {
  theme: ThemeMode;
  lang: LangMode;
  onToggleTheme: () => void;
  onSelectLang: (lang: LangMode) => void;
  onLoginSuccess: () => void;
  onBackToSite: () => void;
}

export function AdminLogin({
  theme,
  lang,
  onToggleTheme,
  onSelectLang,
  onLoginSuccess,
  onBackToSite,
}: AdminLoginProps) {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [email, setEmail] = useState('elsayedyoussef674@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter both email/username and password.'
          : 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
      );
      return;
    }
    if (password.trim().length < 6) {
      setError(
        lang === 'en'
          ? 'Password must be at least 6 characters (preview check).'
          : 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.'
      );
      return;
    }
    setLoading(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      onLoginSuccess();
    }, 650);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[var(--ye-bg)] text-[var(--ye-text)] flex flex-col justify-between p-6 sm:p-10 transition-colors duration-300"
    >
      {/* Top minimal utility row */}
      <div className="flex items-center justify-between gap-4 max-w-[1200px] w-full mx-auto">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'en' ? 'Back to Portfolio' : 'العودة إلى الموقع'}</span>
        </button>

        <div className="flex items-center gap-3">
          <div dir="ltr" className="flex items-center gap-1.5 text-[12px] font-semibold">
            <button
              type="button"
              onClick={() => onSelectLang('en')}
              className={`cursor-pointer ${lang === 'en' ? 'text-[var(--ye-accent)]' : 'text-[var(--ye-muted)]'}`}
            >
              EN
            </button>
            <span className="text-[var(--ye-border)]">|</span>
            <button
              type="button"
              onClick={() => onSelectLang('ar')}
              className={`cursor-pointer ${lang === 'ar' ? 'text-[var(--ye-accent)]' : 'text-[var(--ye-muted)]'}`}
            >
              AR
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Centered Login Surface */}
      <div className="w-full max-w-[440px] mx-auto my-8 bg-[var(--ye-surface)] border border-[var(--ye-border)] p-8 sm:p-10 space-y-7">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-extrabold shrink-0"
              style={{
                backgroundColor: 'var(--ye-accent)',
                color: 'var(--ye-accent-ink)',
              }}
            >
              YE
            </span>
            <div>
              <h1 className="text-[20px] font-bold tracking-tight leading-tight">
                {lang === 'en' ? 'Admin Dashboard' : 'لوحة التحكم'}
              </h1>
              <p className="text-[12px] text-[var(--ye-muted)]">
                {lang === 'en' ? 'Portfolio Content Manager' : 'إدارة محتوى البورتفوليو'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 px-3.5 py-2.5 text-[12px] text-[var(--ye-muted)] border border-[var(--ye-border)] bg-[var(--ye-bg)]">
          <Lock className="w-4 h-4 text-[var(--ye-accent)] shrink-0 mt-0.5" />
          <p>
            {lang === 'en'
              ? 'UI preview only — no authentication backend connected yet. Click Sign In to explore the dashboard.'
              : 'واجهة معاينة فقط بدون ربط خادم مصادقة بعد. اضغط تسجيل الدخول لاستعراض لوحة التحكم.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
              {lang === 'en' ? 'Email or Username' : 'البريد الإلكتروني أو اسم المستخدم'}
            </label>
            <input
              id="admin-email"
              type="text"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-pass" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
              {lang === 'en' ? 'Password' : 'كلمة المرور'}
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                dir="ltr"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full ps-3.5 pe-10 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-[var(--ye-muted)] hover:text-[var(--ye-text)] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[12.5px] pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--ye-muted)]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[var(--ye-accent)] w-3.5 h-3.5"
              />
              <span>{lang === 'en' ? 'Remember me' : 'تذكّرني'}</span>
            </label>
            <span className="text-[var(--ye-muted)]">
              {lang === 'en' ? 'Backend auth pending' : 'الربط الخلفي لاحقاً'}
            </span>
          </div>

          {error && (
            <div role="alert" className="px-3.5 py-2.5 text-[12.5px] text-rose-400 border border-rose-500/40 bg-rose-500/10">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-[13.5px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{
              backgroundColor: 'var(--ye-accent)',
              color: 'var(--ye-accent-ink)',
            }}
          >
            {loading
              ? lang === 'en'
                ? 'Signing in...'
                : 'جاري الدخول...'
              : lang === 'en'
                ? 'Sign In to Dashboard'
                : 'الدخول إلى لوحة التحكم'}
          </button>
        </form>
      </div>

      <p className="text-center text-[12px] text-[var(--ye-muted)]">
        {lang === 'en'
          ? 'Youssef Elsayed · Future Django REST Framework + MySQL Integration Point'
          : 'يوسف السيد · واجهة مهيأة للربط المستقبلي مع Django REST + MySQL'}
      </p>
    </div>
  );
}
