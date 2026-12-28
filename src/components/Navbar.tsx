import { useEffect, useState } from 'react';
import { Moon, Sun, Menu, X } from 'lucide-react';
import { LangMode, SITE_COPY, ThemeMode } from '../data/siteContent';

interface NavbarProps {
  theme: ThemeMode;
  lang: LangMode;
  onToggleTheme: () => void;
  onSelectLang: (lang: LangMode) => void;
  activeView?: 'home' | 'projects' | 'project-details';
  onNavigateHomeSection?: (sectionId: string) => void;
}

export function Navbar({
  theme,
  lang,
  onToggleTheme,
  onSelectLang,
  activeView = 'home',
  onNavigateHomeSection,
}: NavbarProps) {
  const copy = SITE_COPY[lang];
  const isDark = theme === 'dark';
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: copy.nav.home, href: '#home' },
    { id: 'about', label: copy.nav.about, href: '#about' },
    { id: 'skills', label: copy.nav.skills, href: '#skills' },
    { id: 'projects', label: copy.nav.projects, href: '#projects' },
    { id: 'certificates', label: copy.nav.certificates, href: '#certificates' },
    { id: 'contact', label: copy.nav.contact, href: '#contact' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    setMenuOpen(false);
    if (onNavigateHomeSection && (activeView !== 'home' || id === 'home')) {
      e.preventDefault();
      onNavigateHomeSection(id);
    }
  };

  useEffect(() => {
    if (activeView !== 'home') {
      setActiveId('projects');
      setScrolled(window.scrollY > 24);
      const onSubpageScroll = () => setScrolled(window.scrollY > 24);
      window.addEventListener('scroll', onSubpageScroll, { passive: true });
      return () => window.removeEventListener('scroll', onSubpageScroll);
    }

    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const scrollMid = window.scrollY + window.innerHeight * 0.35;
      const sections = ['contact', 'certificates', 'education', 'projects', 'skills', 'about', 'home'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMid) {
          setActiveId(id === 'education' ? 'projects' : id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-[72px] transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--ye-border)] backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
      style={{
        backgroundColor: scrolled ? 'var(--ye-glass)' : 'transparent',
      }}
    >
      <div className="max-w-[1380px] mx-auto h-full px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-6">
        {/* Zone 1: YE circular monogram + wordmark (matching attached design) */}
        <a
          href="#home"
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group"
          onClick={(e) => handleLinkClick(e, 'home')}
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-extrabold tracking-tight transition-transform duration-300 group-hover:scale-105"
            style={{
              backgroundColor: 'var(--ye-accent)',
              color: 'var(--ye-accent-ink)',
            }}
          >
            YE
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[var(--ye-text)]">
            {copy.brand}
          </span>
        </a>

        {/* Zone 2: Clean centered single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[13px] font-medium"
        >
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[var(--ye-accent)]'
                    : 'text-[var(--ye-muted)] hover:text-[var(--ye-text)]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full transition-transform duration-300 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                  style={{ backgroundColor: 'var(--ye-accent)' }}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch pill (Moon / Sun) + EN | AR toggle */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            dir="ltr"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative inline-flex items-center justify-between w-[58px] h-[30px] px-1.5 rounded-full border border-[var(--ye-border)] bg-[var(--ye-surface)] transition-colors hover:border-[var(--ye-accent)] cursor-pointer shrink-0"
          >
            <Moon
              className={`w-3.5 h-3.5 z-10 transition-colors ${
                isDark ? 'text-[var(--ye-accent-ink)]' : 'text-[var(--ye-muted)]'
              }`}
              strokeWidth={2}
            />
            <Sun
              className={`w-3.5 h-3.5 z-10 transition-colors ${
                !isDark ? 'text-[var(--ye-accent-ink)]' : 'text-[var(--ye-muted)]'
              }`}
              strokeWidth={2}
            />
            <span
              aria-hidden="true"
              className={`absolute top-[3px] w-[22px] h-[22px] rounded-full transition-transform duration-300 ${
                isDark ? 'left-[3px] translate-x-0' : 'left-[3px] translate-x-[28px]'
              }`}
              style={{ backgroundColor: 'var(--ye-accent)' }}
            />
          </button>

          <div
            dir="ltr"
            className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide shrink-0"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => onSelectLang('en')}
              className={`cursor-pointer transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'text-[var(--ye-text)]'
                  : 'text-[var(--ye-muted)] hover:text-[var(--ye-text)]'
              }`}
            >
              EN
            </button>
            <span className="text-[var(--ye-muted)]/50" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => onSelectLang('ar')}
              className={`cursor-pointer transition-colors whitespace-nowrap ${
                lang === 'ar'
                  ? 'text-[var(--ye-text)]'
                  : 'text-[var(--ye-muted)] hover:text-[var(--ye-text)]'
              }`}
            >
              AR
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="lg:hidden p-1.5 text-[var(--ye-text)] cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div
          className="lg:hidden border-b border-[var(--ye-border)] backdrop-blur-lg px-6 py-5 flex flex-col gap-3.5"
          style={{ backgroundColor: 'var(--ye-glass)' }}
        >
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.id)}
              className={`text-[15px] font-medium transition-colors ${
                activeId === link.id ? 'text-[var(--ye-accent)]' : 'text-[var(--ye-text)]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
