import { useEffect, useState } from 'react';
import { LangMode, ThemeMode } from './data/siteContent';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollPortalSection } from './components/ScrollPortalSection';
import { ManifestoAndAbout } from './components/ManifestoAndAbout';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [lang, setLang] = useState<LangMode>('en');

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

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[var(--ye-bg)] text-[var(--ye-text)] transition-colors duration-300"
    >
      <Navbar
        theme={theme}
        lang={lang}
        onToggleTheme={toggleTheme}
        onSelectLang={setLang}
      />

      <main>
        <HeroSection theme={theme} lang={lang} />
        <ScrollPortalSection theme={theme} lang={lang} />
        <ManifestoAndAbout theme={theme} lang={lang} />
      </main>
    </div>
  );
}
