import { useCallback, useEffect, useState } from 'react';
import { LangMode, ThemeMode } from './data/siteContent';
import { PortfolioProvider } from './context/PortfolioContext';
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

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [lang, setLang] = useState<LangMode>('en');
  const [view, setView] = useState<AppView>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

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

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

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
    <PortfolioProvider>
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-screen bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300"
      >
        {view === 'admin' ? (
          <AdminPortal
            theme={theme}
            lang={lang}
            onToggleTheme={toggleTheme}
            onSelectLang={setLang}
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
              onSelectLang={setLang}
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
    </PortfolioProvider>
  );
}
