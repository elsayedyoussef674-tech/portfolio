import { useCallback, useEffect, useRef, useState } from 'react';
import { LangMode, ThemeMode } from './data/siteContent';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollPortalSection } from './components/ScrollPortalSection';
import { ManifestoAndAbout } from './components/ManifestoAndAbout';
import { SkillsSection } from './components/portfolio/SkillsSection';
import { FeaturedProjectsSection } from './components/portfolio/FeaturedProjectsSection';
import { EducationSection } from './components/portfolio/EducationSection';
import { CertificationsSection } from './components/portfolio/CertificationsSection';
import { ContactSection } from './components/portfolio/ContactSection';
import { AllProjectsPage } from './components/portfolio/AllProjectsPage';
import { ProjectDetailsPage } from './components/portfolio/ProjectDetailsPage';
import { AdminPortal } from './components/admin/AdminPortal';

type AppView = 'home' | 'projects' | 'project-details' | 'admin';

const VISITOR_THEME_KEY = 'ye_visitor_theme';
const VISITOR_LANG_KEY = 'ye_visitor_lang';

function readVisitorTheme(): ThemeMode | null {
  try {
    const value = localStorage.getItem(VISITOR_THEME_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function readVisitorLang(): LangMode | null {
  try {
    const value = localStorage.getItem(VISITOR_LANG_KEY);
    return value === 'en' || value === 'ar' ? value : null;
  } catch {
    return null;
  }
}

function updateMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  if (tag.getAttribute('content') !== content) {
    tag.setAttribute('content', content);
  }
}

function readMetaContent(attr: 'name' | 'property', key: string): string {
  return (
    document.head
      .querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      ?.getAttribute('content') ?? ''
  );
}

function AppShell() {
  const { settings, settingsLoaded } = usePortfolio();
  const [theme, setTheme] = useState<ThemeMode>(() => readVisitorTheme() ?? settings.defaultTheme);
  const [lang, setLang] = useState<LangMode>(() => readVisitorLang() ?? settings.defaultLanguage);
  const [view, setView] = useState<AppView>(() => {
    const isAdminPath = window.location.pathname.replace(/\\/+$/, '') === '/admin';
    const isPasswordReset = new URLSearchParams(window.location.search).get('reset_password') === '1';
    return isAdminPath || isPasswordReset ? 'admin' : 'home';
  });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Keep the admin view addressable so refreshes and direct links reopen it.
  useEffect(() => {
    const syncViewFromLocation = () => {
      const isAdminPath = window.location.pathname.replace(/\\/+$/, '') === '/admin';
      const isPasswordReset = new URLSearchParams(window.location.search).get('reset_password') === '1';
      setView(isAdminPath || isPasswordReset ? 'admin' : 'home');
    };

    window.addEventListener('popstate', syncViewFromLocation);
    return () => window.removeEventListener('popstate', syncViewFromLocation);
  }, []);

  useEffect(() => {
    const isAdminPath = window.location.pathname.replace(/\\/+$/, '') === '/admin';

    if (view === 'admin' && !isAdminPath) {
      window.history.pushState({}, '', `/admin${window.location.search}`);
    } else if (view !== 'admin' && isAdminPath) {
      window.history.pushState({}, '', '/');
    }
  }, [view]);

  // Capture initial HTML fallback metadata once before any dynamic updates
  const fallbackMetaRef = useRef<{
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    twitterTitle: string;
    twitterDescription: string;
  } | null>(null);

  if (fallbackMetaRef.current === null && typeof document !== 'undefined') {
    fallbackMetaRef.current = {
      title: document.title,
      description: readMetaContent('name', 'description'),
      ogTitle: readMetaContent('property', 'og:title'),
      ogDescription: readMetaContent('property', 'og:description'),
      twitterTitle: readMetaContent('name', 'twitter:title'),
      twitterDescription: readMetaContent('name', 'twitter:description'),
    };
  }

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (!settingsLoaded) return;
    if (readVisitorTheme() === null) {
      setTheme(settings.defaultTheme);
    }
    if (readVisitorLang() === null) {
      setLang(settings.defaultLanguage);
    }
  }, [settingsLoaded, settings.defaultTheme, settings.defaultLanguage]);

  useEffect(() => {
    const fallback = fallbackMetaRef.current;
    if (!fallback) return;

    const nextTitle = settings.siteTitle.trim();
    const nextDescription = settings.metaDescription.trim();
    const nextKeywords = settings.metaKeywords.trim();

    document.title = nextTitle || fallback.title;
    updateMetaTag('name', 'description', nextDescription || fallback.description);
    if (nextKeywords) {
      updateMetaTag('name', 'keywords', nextKeywords);
    }
    updateMetaTag('property', 'og:title', nextTitle || fallback.ogTitle || fallback.title);
    updateMetaTag(
      'property',
      'og:description',
      nextDescription || fallback.ogDescription || fallback.description
    );
    updateMetaTag('name', 'twitter:title', nextTitle || fallback.twitterTitle || fallback.title);
    updateMetaTag(
      'name',
      'twitter:description',
      nextDescription || fallback.twitterDescription || fallback.description
    );
  }, [settings.siteTitle, settings.metaDescription, settings.metaKeywords]);

  const toggleTheme = () =>
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(VISITOR_THEME_KEY, next);
      } catch {
        // Ignore restricted storage errors
      }
      return next;
    });

  const handleSelectLang = useCallback((next: LangMode) => {
    try {
      localStorage.setItem(VISITOR_LANG_KEY, next);
    } catch {
      // Ignore restricted storage errors
    }
    setLang(next);
  }, []);

  const handleNavigateHomeSection = useCallback(
    (sectionId: string) => {
      const scrollToTarget = () => {
        if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (view !== 'home') {
        setView('home');
        window.setTimeout(scrollToTarget, 60);
      } else {
        scrollToTarget();
      }
    },
    [view]
  );

  const openProjectDetails = useCallback((projectId: string) => {
    setSelectedProjectId(projectId);
    setView('project-details');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openAllProjects = useCallback(() => {
    setView('projects');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openAdmin = useCallback(() => {
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-screen bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300"
      >
        {view === 'admin' ? (
          <AdminPortal
            theme={theme}
            lang={lang}
            onToggleTheme={toggleTheme}
            onSelectLang={handleSelectLang}
            onExitAdmin={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        ) : (
          <>
            <Navbar
              theme={theme}
              lang={lang}
              onToggleTheme={toggleTheme}
              onSelectLang={handleSelectLang}
              activeView={view}
              onNavigateHomeSection={handleNavigateHomeSection}
            />

            <main>
              {view === 'home' && (
                <>
                  <HeroSection theme={theme} lang={lang} />
                  <ScrollPortalSection theme={theme} lang={lang} />
                  <ManifestoAndAbout theme={theme} lang={lang} />
                  <SkillsSection lang={lang} />
                  <FeaturedProjectsSection
                    lang={lang}
                    onViewProject={openProjectDetails}
                    onViewAll={openAllProjects}
                  />
                  <EducationSection lang={lang} />
                  <CertificationsSection lang={lang} />
                  <ContactSection lang={lang} onOpenAdmin={openAdmin} />
                </>
              )}

              {view === 'projects' && (
                <>
                  <AllProjectsPage
                    lang={lang}
                    onBack={() => {
                      setView('home');
                      window.setTimeout(() => {
                        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                      }, 60);
                    }}
                    onViewProject={openProjectDetails}
                  />
                  <ContactSection lang={lang} onOpenAdmin={openAdmin} />
                </>
              )}

              {view === 'project-details' && (
                <>
                  <ProjectDetailsPage
                    projectId={selectedProjectId ?? ''}
                    lang={lang}
                    onBack={openAllProjects}
                    onViewProject={openProjectDetails}
                  />
                  <ContactSection lang={lang} onOpenAdmin={openAdmin} />
                </>
              )}
            </main>
          </>
        )}
      </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <AppShell />
    </PortfolioProvider>
  );
}
