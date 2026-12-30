import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Tags,
  Bell,
  Mail,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Settings,
  Sun,
  UserPen,
  Wrench,
  X,
} from 'lucide-react';
import { LangMode, ThemeMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { AdminLogin } from './AdminLogin';
import { AdminOverview, AdminSection } from './AdminOverview';
import { AdminProjects } from './AdminProjects';
import { AdminCategories } from './AdminCategories';
import { AdminSkills } from './AdminSkills';
import { AdminCertificates } from './AdminCertificates';
import { AdminEducation } from './AdminEducation';
import { AdminProfile } from './AdminProfile';
import { AdminMedia } from './AdminMedia';
import { AdminMessages } from './AdminMessages';
import { AdminSettings } from './AdminSettings';
import { adminLogout, getAdminSession } from '../../services/api';

interface AdminPortalProps {
  theme: ThemeMode;
  lang: LangMode;
  onToggleTheme: () => void;
  onSelectLang: (lang: LangMode) => void;
  onExitAdmin: () => void;
}

export function AdminPortal({
  theme,
  lang,
  onToggleTheme,
  onSelectLang,
  onExitAdmin,
}: AdminPortalProps) {
  const { profile, activity } = usePortfolio();
  const isRtl = lang === 'ar';
  const [signedIn, setSignedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((session) => {
        if (active) {
          setSignedIn(session.authenticated);
        }
      })
      .catch(() => { if (active) setSignedIn(false); })
      .finally(() => { if (active) setAuthChecking(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    window.dispatchEvent(new Event('portfolio:refresh-projects'));
    window.dispatchEvent(new Event('portfolio:refresh-media'));
  }, [signedIn]);

  const handleSignOut = async () => {
    try {
      await adminLogout();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
    setSignedIn(false);
  };

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileSidebarOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [notifOpen]);

  if (authChecking) {
    return <div className="min-h-screen flex items-center justify-center bg-[var(--ye-bg)] text-[var(--ye-muted)]">{lang === 'en' ? 'Checking admin session...' : 'جارٍ التحقق من جلسة الإدارة...'}</div>;
  }

  if (!signedIn) {
    return (
      <AdminLogin
        theme={theme}
        lang={lang}
        onToggleTheme={onToggleTheme}
        onSelectLang={onSelectLang}
        onLoginSuccess={() => setSignedIn(true)}
        onBackToSite={onExitAdmin}
      />
    );
  }

  const navItems: {
    id: AdminSection;
    label: { en: string; ar: string };
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'overview', label: { en: 'Overview', ar: 'نظرة عامة' }, icon: LayoutDashboard },
    { id: 'projects', label: { en: 'Projects', ar: 'المشاريع' }, icon: FolderKanban },
    { id: 'categories', label: { en: 'Categories', ar: 'التصنيفات' }, icon: Tags },
    { id: 'skills', label: { en: 'Skills', ar: 'المهارات' }, icon: Wrench },
    { id: 'certificates', label: { en: 'Certifications', ar: 'الشهادات' }, icon: Award },
    { id: 'education', label: { en: 'Education', ar: 'التعليم' }, icon: GraduationCap },
    { id: 'profile', label: { en: 'Profile / About', ar: 'الملف الشخصي' }, icon: UserPen },
    { id: 'media', label: { en: 'Media Library', ar: 'مكتبة الوسائط' }, icon: ImageIcon },
    { id: 'messages', label: { en: 'Messages', ar: 'الرسائل' }, icon: Mail },
    { id: 'settings', label: { en: 'Settings', ar: 'الإعدادات' }, icon: Settings },
  ];

  const activeLabel = navItems.find((i) => i.id === section)?.label[lang] ?? '';

  const renderSection = () => {
    switch (section) {
      case 'overview':
        return <AdminOverview lang={lang} onNavigate={setSection} />;
      case 'projects':
        return <AdminProjects lang={lang} />;
      case 'categories':
        return <AdminCategories lang={lang} />;
      case 'skills':
        return <AdminSkills lang={lang} />;
      case 'certificates':
        return <AdminCertificates lang={lang} />;
      case 'education':
        return <AdminEducation lang={lang} />;
      case 'profile':
        return <AdminProfile lang={lang} />;
      case 'media':
        return <AdminMedia lang={lang} />;
      case 'messages':
        return <AdminMessages lang={lang} />;
      case 'settings':
        return <AdminSettings lang={lang} />;
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300"
    >
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Desktop Sidebar (in normal flex flow — pushes content cleanly, never overlaps) */}
      <aside
        aria-hidden={!desktopSidebarOpen}
        className={`hidden lg:flex shrink-0 sticky top-0 h-screen overflow-hidden bg-[var(--ye-surface)] transition-[width,border-color] duration-200 ${
          desktopSidebarOpen
            ? 'w-[260px] border-e border-[var(--ye-border)]'
            : 'w-0 border-e-0'
        }`}
      >
        <div
          className={`w-[260px] h-full flex flex-col justify-between shrink-0 ${
            desktopSidebarOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
          }`}
        >
          <div>
            <div className="h-16 px-5 border-b border-[var(--ye-border)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-extrabold shrink-0"
                  style={{
                    backgroundColor: 'var(--ye-accent)',
                    color: 'var(--ye-accent-ink)',
                  }}
                >
                  YE
                </span>
                <span className="text-[14px] font-bold tracking-tight truncate">
                  {lang === 'en' ? 'Admin Panel' : 'لوحة التحكم'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(false)}
                aria-label={lang === 'en' ? 'Collapse sidebar' : 'إغلاق القائمة الجانبية'}
                className="p-1.5 text-[var(--ye-muted)] hover:text-[var(--ye-text)] transition-colors cursor-pointer shrink-0"
              >
                {isRtl ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--ye-accent)]/12 text-[var(--ye-accent)]'
                        : 'text-[var(--ye-muted)] hover:text-[var(--ye-text)] hover:bg-[var(--ye-bg)]/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label[lang]}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-[var(--ye-border)] space-y-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'en' ? 'View Live Site' : 'عرض الموقع'}</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] text-[var(--ye-muted)] hover:text-rose-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'en' ? 'Sign Out' : 'تسجيل الخروج'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <aside
        aria-hidden={!mobileSidebarOpen}
        className={`lg:hidden fixed top-0 inset-y-0 start-0 z-50 w-[260px] max-w-[82vw] h-screen bg-[var(--ye-surface)] border-e border-[var(--ye-border)] flex flex-col justify-between transition-transform duration-200 ${
          mobileSidebarOpen
            ? 'translate-x-0 pointer-events-auto'
            : isRtl
              ? 'translate-x-full pointer-events-none'
              : '-translate-x-full pointer-events-none'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-[var(--ye-border)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-extrabold shrink-0"
                style={{
                  backgroundColor: 'var(--ye-accent)',
                  color: 'var(--ye-accent-ink)',
                }}
              >
                YE
              </span>
              <span className="text-[14px] font-bold tracking-tight">
                {lang === 'en' ? 'Admin Panel' : 'لوحة التحكم'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label={lang === 'en' ? 'Close sidebar' : 'إغلاق القائمة'}
              className="p-1 text-[var(--ye-muted)] hover:text-[var(--ye-text)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ye-accent)]/12 text-[var(--ye-accent)]'
                      : 'text-[var(--ye-muted)] hover:text-[var(--ye-text)] hover:bg-[var(--ye-bg)]/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label[lang]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[var(--ye-border)] space-y-2">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'View Live Site' : 'عرض الموقع'}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] text-[var(--ye-muted)] hover:text-rose-500 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Sign Out' : 'تسجيل الخروج'}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-[var(--ye-border)] bg-[var(--ye-bg)]/95 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              aria-label={
                mobileSidebarOpen
                  ? lang === 'en'
                    ? 'Close sidebar'
                    : 'إغلاق القائمة الجانبية'
                  : lang === 'en'
                    ? 'Open sidebar'
                    : 'فتح القائمة الجانبية'
              }
              aria-expanded={mobileSidebarOpen}
              className="lg:hidden p-1.5 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] text-[var(--ye-text)] transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen((v) => !v)}
              aria-label={
                desktopSidebarOpen
                  ? lang === 'en'
                    ? 'Hide sidebar'
                    : 'إخفاء القائمة الجانبية'
                  : lang === 'en'
                    ? 'Show sidebar'
                    : 'إظهار القائمة الجانبية'
              }
              aria-expanded={desktopSidebarOpen}
              className="hidden lg:inline-flex items-center justify-center p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] text-[var(--ye-text)] transition-colors cursor-pointer shrink-0"
            >
              {isRtl ? (
                desktopSidebarOpen ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelRightOpen className="w-4 h-4" />
                )
              ) : desktopSidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>

            <div className="text-[13px] truncate">
              <span className="text-[var(--ye-muted)]">{lang === 'en' ? 'Admin' : 'الإدارة'}</span>
              <span className="mx-2 text-[var(--ye-border)]">/</span>
              <span className="font-semibold">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Language Switch — visible across mobile & desktop */}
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

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Sign Out — always available in the top bar */}
            <button
              type="button"
              onClick={handleSignOut}
              aria-label={lang === 'en' ? 'Sign out' : 'تسجيل الخروج'}
              title={lang === 'en' ? 'Sign out' : 'تسجيل الخروج'}
              className="inline-flex items-center gap-2 px-2.5 py-2 border border-[var(--ye-border)] text-[var(--ye-muted)] hover:text-rose-500 hover:border-rose-500 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-[12px] font-medium">
                {lang === 'en' ? 'Sign Out' : 'تسجيل الخروج'}
              </span>
            </button>

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
              </button>
              {notifOpen && (
                <div className="absolute end-0 mt-2 w-[280px] bg-[var(--ye-surface)] border border-[var(--ye-border)] shadow-xl z-40">
                  <div className="px-4 py-3 border-b border-[var(--ye-border)] text-[12px] font-semibold">
                    {lang === 'en' ? 'Recent Updates' : 'آخر التحديثات'}
                  </div>
                  <div className="divide-y divide-[var(--ye-border)] max-h-[260px] overflow-y-auto">
                    {activity.slice(0, 4).map((a) => (
                      <div key={a.id} className="px-4 py-3 text-[12.5px]">
                        <div className="font-medium">{a.action[lang]}</div>
                        <div className="text-[11.5px] text-[var(--ye-muted)] truncate">
                          {a.target} · {a.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Account Preview */}
            <div className="hidden md:flex items-center gap-2.5 ps-2 border-s border-[var(--ye-border)]">
              {profile.profileImage && (
                <img
                  src={profile.profileImage}
                  alt={profile.fullName[lang]}
                  className="w-7 h-7 rounded-full object-cover object-[50%_18%] bg-[#061014]"
                />
              )}
              <span className="text-[12.5px] font-medium truncate max-w-[130px]">
                {profile.fullName[lang]}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 max-w-[1380px] w-full mx-auto">
          {renderSection()}
        </main>
      </div>
    </div>
  );
}
