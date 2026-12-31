import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { LangMode, ThemeMode } from '../../data/siteContent';
import { adminLogin, confirmPasswordReset, requestPasswordReset } from '../../services/api';

interface AdminLoginProps {
  theme: ThemeMode;
  lang: LangMode;
  onToggleTheme: () => void;
  onSelectLang: (lang: LangMode) => void;
  onLoginSuccess: () => void;
  onBackToSite: () => void;
}

type LoginMode = 'login' | 'forgot' | 'reset';

export function AdminLogin({ theme, lang, onToggleTheme, onSelectLang, onLoginSuccess, onBackToSite }: AdminLoginProps) {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [mode, setMode] = useState<LoginMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetUid, setResetUid] = useState('');
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const uid = params.get('uid');
    const token = params.get('token');
    if (params.get('reset_password') === '1' && uid && token) {
      setResetUid(uid);
      setResetToken(token);
      setMode('reset');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const isEn = lang === 'en';
  const labels = {
    title: isEn ? 'Admin Dashboard' : 'لوحة التحكم',
    subtitle: isEn ? 'Portfolio Content Manager' : 'إدارة محتوى البورتفوليو',
    identifier: isEn ? 'Email or Username' : 'البريد الإلكتروني أو اسم المستخدم',
    email: isEn ? 'Account Email' : 'البريد الإلكتروني للحساب',
    password: isEn ? 'Password' : 'كلمة المرور',
    newPassword: isEn ? 'New Password' : 'كلمة المرور الجديدة',
    confirm: isEn ? 'Confirm New Password' : 'تأكيد كلمة المرور الجديدة',
    login: isEn ? 'Sign In to Dashboard' : 'الدخول إلى لوحة التحكم',
    forgot: isEn ? 'Forgot password?' : 'نسيت كلمة المرور؟',
    send: isEn ? 'Send Reset Link' : 'إرسال رابط الاستعادة',
    reset: isEn ? 'Reset Password' : 'إعادة تعيين كلمة المرور',
    back: isEn ? 'Back to Sign In' : 'العودة لتسجيل الدخول',
  };

  const changeMode = (next: LoginMode) => {
    setMode(next);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await adminLogin(identifier.trim(), password);
        onLoginSuccess();
      } else if (mode === 'forgot') {
        const result = await requestPasswordReset(email.trim());
        setNotice(result.detail);
      } else {
        if (password !== confirmPassword) {
          throw new Error(isEn ? 'The passwords do not match.' : 'كلمتا المرور غير متطابقتين.');
        }
        const result = await confirmPasswordReset(resetUid, resetToken, password);
        setNotice(result.detail);
        setPassword('');
        setConfirmPassword('');
        setMode('login');
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : (isEn ? 'Something went wrong. Please try again.' : 'حدث خطأ، حاول مرة أخرى.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--ye-bg)] text-[var(--ye-text)] flex flex-col justify-between p-6 sm:p-10 transition-colors duration-300">
      <div className="flex items-center justify-between gap-4 max-w-[1200px] w-full mx-auto">
        <button type="button" onClick={onBackToSite} className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors cursor-pointer">
          <BackIcon className="w-4 h-4" /><span>{isEn ? 'Back to Portfolio' : 'العودة إلى الموقع'}</span>
        </button>
        <div className="flex items-center gap-3">
          <div dir="ltr" className="flex items-center gap-1.5 text-[12px] font-semibold">
            <button type="button" onClick={() => onSelectLang('en')} className={isEn ? 'text-[var(--ye-accent)] cursor-pointer' : 'text-[var(--ye-muted)] cursor-pointer'}>EN</button>
            <span className="text-[var(--ye-border)]">|</span>
            <button type="button" onClick={() => onSelectLang('ar')} className={!isEn ? 'text-[var(--ye-accent)] cursor-pointer' : 'text-[var(--ye-muted)] cursor-pointer'}>AR</button>
          </div>
          <button type="button" onClick={onToggleTheme} aria-label="Toggle theme" className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="w-full max-w-[440px] mx-auto my-8 bg-[var(--ye-surface)] border border-[var(--ye-border)] p-8 sm:p-10 space-y-7">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-extrabold shrink-0" style={{ backgroundColor: 'var(--ye-accent)', color: 'var(--ye-accent-ink)' }}>YE</span>
          <div>
            <h1 className="text-[20px] font-bold tracking-tight leading-tight">{labels.title}</h1>
            <p className="text-[12px] text-[var(--ye-muted)]">{labels.subtitle}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 px-3.5 py-2.5 text-[12px] text-[var(--ye-muted)] border border-[var(--ye-border)] bg-[var(--ye-bg)]">
          <Lock className="w-4 h-4 text-[var(--ye-accent)] shrink-0 mt-0.5" />
          <p>
            {mode === 'login'
              ? (isEn ? 'Sign in with your Django admin account. Only staff accounts can access this dashboard.' : 'سجّل الدخول بحساب الإدارة في Django. حسابات Staff فقط يمكنها الوصول إلى لوحة التحكم.')
              : mode === 'forgot'
                ? (isEn ? 'Enter the email address associated with your admin account. If eligible, a reset link will be sent.' : 'أدخل البريد المرتبط بحساب الإدارة. إذا كان الحساب مؤهلاً، سيتم إرسال رابط الاستعادة.')
                : (isEn ? 'Choose a new password for your admin account.' : 'اختر كلمة مرور جديدة لحساب الإدارة.')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'login' && (
            <div className="space-y-1.5">
              <label htmlFor="admin-identifier" className="text-[12.5px] font-medium text-[var(--ye-muted)]">{labels.identifier}</label>
              <input id="admin-identifier" type="text" dir="ltr" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="w-full px-3.5 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]" />
            </div>
          )}

          {mode === 'forgot' && (
            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="text-[12.5px] font-medium text-[var(--ye-muted)]">{labels.email}</label>
              <input id="reset-email" type="email" dir="ltr" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]" />
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="space-y-1.5">
              <label htmlFor="admin-pass" className="text-[12.5px] font-medium text-[var(--ye-muted)]">{mode === 'reset' ? labels.newPassword : labels.password}</label>
              <div className="relative">
                <input id="admin-pass" dir="ltr" type={showPass ? 'text' : 'password'} autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full ps-3.5 pe-10 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]" />
                <button type="button" onClick={() => setShowPass((value) => !value)} aria-label={showPass ? 'Hide password' : 'Show password'} className="absolute top-1/2 -translate-y-1/2 end-3 text-[var(--ye-muted)] hover:text-[var(--ye-text)] cursor-pointer">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div className="space-y-1.5">
              <label htmlFor="confirm-pass" className="text-[12.5px] font-medium text-[var(--ye-muted)]">{labels.confirm}</label>
              <input id="confirm-pass" dir="ltr" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3.5 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px]" />
            </div>
          )}

          {error && <div role="alert" className="px-3.5 py-2.5 text-[12.5px] text-rose-400 border border-rose-500/40 bg-rose-500/10">{error}</div>}
          {notice && <div role="status" className="px-3.5 py-2.5 text-[12.5px] text-[var(--ye-accent)] border border-[var(--ye-accent)]/40 bg-[var(--ye-accent)]/10">{notice}</div>}

          <button type="submit" disabled={loading} className="w-full py-3 text-[13.5px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer" style={{ backgroundColor: 'var(--ye-accent)', color: 'var(--ye-accent-ink)' }}>
            {loading ? (isEn ? 'Please wait...' : 'يرجى الانتظار...') : mode === 'login' ? labels.login : mode === 'forgot' ? labels.send : labels.reset}
          </button>
        </form>

        {mode === 'login'
          ? <button type="button" onClick={() => changeMode('forgot')} className="w-full text-center text-[12.5px] text-[var(--ye-accent)] hover:underline cursor-pointer">{labels.forgot}</button>
          : <button type="button" onClick={() => changeMode('login')} className="w-full text-center text-[12.5px] text-[var(--ye-muted)] hover:text-[var(--ye-accent)] cursor-pointer">{labels.back}</button>}
      </div>

      <p className="text-center text-[12px] text-[var(--ye-muted)]">{isEn ? 'Youssef Elsayed · Secure Django Authentication' : 'يوسف السيد · تسجيل دخول آمن باستخدام Django'}</p>
    </div>
  );
}
