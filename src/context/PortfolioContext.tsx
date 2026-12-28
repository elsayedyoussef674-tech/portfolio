import { createContext, useContext, useEffect, useState } from 'react';
import {
  ActivityEntry,
  CertificateItem,
  EducationItem,
  INITIAL_ACTIVITY,
  INITIAL_CERTIFICATES,
  INITIAL_EDUCATION,
  INITIAL_MEDIA,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
  MediaAsset,
  ProfileData,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from '../data/portfolioData';

const STORAGE_KEY = 'youssef_portfolio_cms_v1';

interface PortfolioStoreState {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  certificates: CertificateItem[];
  education: EducationItem[];
  media: MediaAsset[];
  settings: SiteSettings;
  activity: ActivityEntry[];
}

interface PortfolioContextValue extends PortfolioStoreState {
  updateProfile: (next: ProfileData) => void;
  upsertProject: (project: ProjectItem) => void;
  deleteProject: (id: string) => void;
  toggleProjectFeatured: (id: string) => void;
  upsertSkill: (skill: SkillItem) => void;
  deleteSkill: (id: string) => void;
  upsertCertificate: (cert: CertificateItem) => void;
  deleteCertificate: (id: string) => void;
  upsertEducation: (edu: EducationItem) => void;
  deleteEducation: (id: string) => void;
  addMedia: (asset: MediaAsset) => void;
  deleteMedia: (id: string) => void;
  updateSettings: (next: SiteSettings) => void;
  resetAllSampleData: () => void;
}

const DEFAULT_STATE: PortfolioStoreState = {
  profile: INITIAL_PROFILE,
  projects: INITIAL_PROJECTS,
  skills: INITIAL_SKILLS,
  certificates: INITIAL_CERTIFICATES,
  education: INITIAL_EDUCATION,
  media: INITIAL_MEDIA,
  settings: INITIAL_SETTINGS,
  activity: INITIAL_ACTIVITY,
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function loadState(): PortfolioStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreState>;
    return {
      profile: parsed.profile ?? INITIAL_PROFILE,
      projects: Array.isArray(parsed.projects) ? parsed.projects : INITIAL_PROJECTS,
      skills: Array.isArray(parsed.skills) ? parsed.skills : INITIAL_SKILLS,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : INITIAL_CERTIFICATES,
      education: Array.isArray(parsed.education) ? parsed.education : INITIAL_EDUCATION,
      media: Array.isArray(parsed.media) ? parsed.media : INITIAL_MEDIA,
      settings: parsed.settings ?? INITIAL_SETTINGS,
      activity: Array.isArray(parsed.activity) ? parsed.activity : INITIAL_ACTIVITY,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortfolioStoreState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted preview browsers
    }
  }, [state]);

  const pushActivity = (
    current: ActivityEntry[],
    en: string,
    ar: string,
    target: string
  ): ActivityEntry[] => [
    {
      id: `act-${Date.now()}`,
      action: { en, ar },
      target,
      time: 'Just now',
    },
    ...current.slice(0, 7),
  ];

  const value: PortfolioContextValue = {
    ...state,
    updateProfile: (next) =>
      setState((s) => ({
        ...s,
        profile: next,
        activity: pushActivity(s.activity, 'Updated profile & About', 'تم تحديث الملف الشخصي', next.fullName.en),
      })),
    upsertProject: (project) =>
      setState((s) => {
        const exists = s.projects.some((p) => p.id === project.id);
        const projects = exists
          ? s.projects.map((p) => (p.id === project.id ? project : p))
          : [project, ...s.projects];
        return {
          ...s,
          projects,
          activity: pushActivity(
            s.activity,
            exists ? 'Updated project' : 'Added new project',
            exists ? 'تم تعديل مشروع' : 'تمت إضافة مشروع جديد',
            project.title.en
          ),
        };
      }),
    deleteProject: (id) =>
      setState((s) => {
        const found = s.projects.find((p) => p.id === id);
        return {
          ...s,
          projects: s.projects.filter((p) => p.id !== id),
          activity: pushActivity(
            s.activity,
            'Deleted project',
            'تم حذف مشروع',
            found?.title.en ?? id
          ),
        };
      }),
    toggleProjectFeatured: (id) =>
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)),
      })),
    upsertSkill: (skill) =>
      setState((s) => {
        const exists = s.skills.some((k) => k.id === skill.id);
        const skills = exists
          ? s.skills.map((k) => (k.id === skill.id ? skill : k))
          : [...s.skills, skill];
        return {
          ...s,
          skills,
          activity: pushActivity(
            s.activity,
            exists ? 'Updated skill' : 'Added skill',
            exists ? 'تم تعديل مهارة' : 'تمت إضافة مهارة',
            skill.name
          ),
        };
      }),
    deleteSkill: (id) =>
      setState((s) => ({
        ...s,
        skills: s.skills.filter((k) => k.id !== id),
      })),
    upsertCertificate: (cert) =>
      setState((s) => {
        const exists = s.certificates.some((c) => c.id === cert.id);
        const certificates = exists
          ? s.certificates.map((c) => (c.id === cert.id ? cert : c))
          : [cert, ...s.certificates];
        return {
          ...s,
          certificates,
          activity: pushActivity(
            s.activity,
            exists ? 'Updated certificate' : 'Added certificate',
            exists ? 'تم تعديل شهادة' : 'تمت إضافة شهادة',
            cert.name.en
          ),
        };
      }),
    deleteCertificate: (id) =>
      setState((s) => ({
        ...s,
        certificates: s.certificates.filter((c) => c.id !== id),
      })),
    upsertEducation: (edu) =>
      setState((s) => {
        const exists = s.education.some((e) => e.id === edu.id);
        const education = exists
          ? s.education.map((e) => (e.id === edu.id ? edu : e))
          : [...s.education, edu];
        return {
          ...s,
          education,
          activity: pushActivity(
            s.activity,
            exists ? 'Updated education entry' : 'Added education entry',
            exists ? 'تم تعديل سجل التعليم' : 'تمت إضافة سجل تعليم',
            edu.institution.en
          ),
        };
      }),
    deleteEducation: (id) =>
      setState((s) => ({
        ...s,
        education: s.education.filter((e) => e.id !== id),
      })),
    addMedia: (asset) =>
      setState((s) => ({
        ...s,
        media: [asset, ...s.media],
        activity: pushActivity(s.activity, 'Uploaded media asset', 'تم رفع ملف وسائط', asset.name),
      })),
    deleteMedia: (id) =>
      setState((s) => ({
        ...s,
        media: s.media.filter((m) => m.id !== id),
      })),
    updateSettings: (next) =>
      setState((s) => ({
        ...s,
        settings: next,
        activity: pushActivity(s.activity, 'Saved site settings', 'تم حفظ إعدادات الموقع', next.siteTitle),
      })),
    resetAllSampleData: () => {
      localStorage.removeItem(STORAGE_KEY);
      setState(DEFAULT_STATE);
    },
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
