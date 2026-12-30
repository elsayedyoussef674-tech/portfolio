import { useState } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { apiMutation } from '../../services/api';
import { currentYear } from '../../utils/dates';
import { isSafeHttpUrl, isValidEmail } from '../../utils/validation';

interface ContactSectionProps {
  lang: LangMode;
  onOpenAdmin: () => void;
}

export function ContactSection({ lang, onOpenAdmin }: ContactSectionProps) {
  const { profile } = usePortfolio();
  const isRtl = lang === 'ar';

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [sendError, setSendError] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) {
      next.name = lang === 'en' ? 'Please enter your name.' : 'يرجى إدخال اسمك.';
    }
    if (!form.email.trim() || !isValidEmail(form.email)) {
      next.email =
        lang === 'en' ? 'Please enter a valid email address.' : 'يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (form.message.trim().length < 10) {
      next.message =
        lang === 'en'
          ? 'Message should be at least 10 characters.'
          : 'يجب أن لا تقل الرسالة عن 10 أحرف.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || !validate()) return;
    setStatus('sending');
    setSendError(false);
    try {
      await apiMutation('/contact/', 'POST', { ...form, subject: form.subject.trim() || 'Portfolio inquiry' });
      setStatus('sent');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('idle');
      setSendError(true);
    }
  };

  return (
    <footer
      id="contact"
      className="scroll-mt-[72px] py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[var(--ye-bg)] text-[var(--ye-text)] border-t border-[var(--ye-border)] transition-colors duration-300"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <p
              className="text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ye-accent)' }}
            >
              {lang === 'en' ? 'Contact' : 'تواصل معي'}
            </p>
            <h2
              className={`font-extrabold ${
                isRtl
                  ? 'text-[clamp(2rem,4vw,3.2rem)] leading-[1.2]'
                  : 'text-[clamp(2.1rem,4.2vw,3.4rem)] leading-[1.03] tracking-[-0.035em]'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {lang === 'en'
                ? "Let's build something intelligent together."
                : 'لنبني معاً شيئاً ذكياً ومؤثراً.'}
            </h2>
            <p className="text-[15px] leading-[1.7] text-[var(--ye-muted)] max-w-[44ch]">
              {lang === 'en'
                ? 'Available for Data Science & AI internships, technical collaborations, and freelance web or analytics projects.'
                : 'متاح لفرص التدريب في علم البيانات والذكاء الاصطناعي، والتعاون التقني، ومشاريع الويب وتحليل البيانات المستقلة.'}
            </p>

            <div className="space-y-4 pt-4 border-t border-[var(--ye-border)] text-[14px]">
              {profile.email.trim() && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 text-[var(--ye-text)] hover:text-[var(--ye-accent)] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[var(--ye-accent)] shrink-0" />
                  <span>{profile.email}</span>
                </a>
              )}

              {profile.location[lang].trim() && (
                <div className="flex items-center gap-3 text-[var(--ye-muted)]">
                  <MapPin className="w-4 h-4 text-[var(--ye-accent)] shrink-0" />
                  <span>{profile.location[lang]}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isSafeHttpUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}

                {isSafeHttpUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {isSafeHttpUrl(profile.whatsappUrl) && (
                  <a
                    href={profile.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] hover:text-[var(--ye-accent)] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{lang === 'en' ? 'WhatsApp' : 'واتساب'}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 sm:p-8 lg:p-10">
            {status === 'sent' ? (
              <div className="py-12 flex flex-col items-center text-center gap-4">
                <CheckCircle2 className="w-11 h-11 text-[var(--ye-accent)]" strokeWidth={1.5} />
                <h3 className="text-[22px] font-bold">
                  {lang === 'en' ? 'Message sent' : 'تم إرسال رسالتك'}
                </h3>
                <p className="text-[14px] text-[var(--ye-muted)] max-w-[42ch]">
                  {lang === 'en'
                    ? 'Thank you. I will get back to you soon.'
                    : 'شكراً لتواصلك، سأرد عليك قريباً.'}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-2 px-5 py-2.5 rounded-full text-[13px] font-semibold border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Send Another Message' : 'إرسال رسالة أخرى'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="cf-name" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Full Name' : 'الاسم الكامل'}
                    </label>
                    <input
                      id="cf-name"
                      type="text"
                      value={form.name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'cf-name-err' : undefined}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder={lang === 'en' ? 'Your name' : 'اسمك'}
                      className="w-full px-4 py-3 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px] transition-colors"
                    />
                    {errors.name && (
                      <p id="cf-name-err" role="alert" className="text-[12px] text-rose-500">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cf-email" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Email Address' : 'البريد الإلكتروني'}
                    </label>
                    <input
                      id="cf-email"
                      type="email"
                      dir="ltr"
                      value={form.email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'cf-email-err' : undefined}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px] transition-colors"
                    />
                    {errors.email && (
                      <p id="cf-email-err" role="alert" className="text-[12px] text-rose-500">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cf-subject" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
                    {lang === 'en' ? 'Subject' : 'الموضوع'}
                  </label>
                  <input
                    id="cf-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder={
                      lang === 'en'
                        ? 'Internship, collaboration, or freelance inquiry'
                        : 'فرصة تدريب أو تعاون أو مشروع حر'
                    }
                    className="w-full px-4 py-3 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cf-msg" className="text-[12.5px] font-medium text-[var(--ye-muted)]">
                    {lang === 'en' ? 'Message' : 'الرسالة'}
                  </label>
                  <textarea
                    id="cf-msg"
                    rows={5}
                    value={form.message}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'cf-msg-err' : undefined}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={
                      lang === 'en'
                        ? 'Tell me about your project or opportunity...'
                        : 'حدثني عن مشروعك أو الفرصة المتاحة...'
                    }
                    className="w-full px-4 py-3 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[14px] transition-colors resize-none"
                  />
                  {errors.message && (
                    <p id="cf-msg-err" role="alert" className="text-[12px] text-rose-500">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ye-accent)',
                      color: 'var(--ye-accent-ink)',
                    }}
                  >
                    <Send className="w-4 h-4" strokeWidth={2} />
                    <span>
                      {status === 'sending'
                        ? lang === 'en'
                          ? 'Sending...'
                          : 'جاري الإرسال...'
                        : lang === 'en'
                          ? 'Send Message'
                          : 'إرسال الرسالة'}
                    </span>
                  </button>

                  {sendError && (
                    <span role="alert" className="text-[12px] text-rose-500">
                      {lang === 'en' ? 'Could not send your message. Please try again later.' : 'تعذر إرسال الرسالة، حاول مرة أخرى لاحقاً.'}
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Minimal Footer Bar with discreet Admin Dashboard Entry */}
        <div className="mt-20 pt-8 border-t border-[var(--ye-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--ye-muted)]">
          <span>
            © {currentYear()} {profile.fullName[lang]}. {profile.location[lang]}.
          </span>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--ye-muted)] hover:text-[var(--ye-accent)] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>{lang === 'en' ? 'Admin Dashboard' : 'لوحة التحكم'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
