import { createContext, useContext, useEffect, useRef, useState } from 'react';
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
  ProjectCategory,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from '../data/portfolioData';
import { displayYear, resolvePreservedDate } from '../utils/dates';
import { resolveProjectSkillIds } from '../utils/skills';
import { isSafeImageSrc } from '../utils/validation';
import { API_ORIGIN, apiMutation, apiRequest, apiUpload } from '../services/api';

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
  settingsLoaded: boolean;
  updateProfile: (next: ProfileData, imageFile?: File | null) => Promise<void>;
  upsertProject: (project: ProjectItem, imageFile?: File | null, galleryFiles?: File[], removeMainImage?: boolean) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  toggleProjectFeatured: (id: string) => Promise<void>;
  upsertSkill: (skill: SkillItem) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  upsertCertificate: (cert: CertificateItem, imageFile?: File | null) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
  upsertEducation: (edu: EducationItem) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;
  addMedia: (file: File, folder: MediaAsset['folder']) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  updateSettings: (next: SiteSettings) => Promise<void>;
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

function sanitizePersistedUrl(url: unknown, fallback: string): string {
  if (typeof url !== 'string' || !isSafeImageSrc(url, { allowBlob: false })) {
    return fallback;
  }
  return url.trim();
}

function mergeProfile(raw: unknown): ProfileData {
  if (!raw || typeof raw !== 'object') return INITIAL_PROFILE;
  const p = raw as Partial<ProfileData>;
  return {
    fullName: { ...INITIAL_PROFILE.fullName, ...p.fullName },
    title: { ...INITIAL_PROFILE.title, ...p.title },
    heroDescription: { ...INITIAL_PROFILE.heroDescription, ...p.heroDescription },
    profileImage: sanitizePersistedUrl(p.profileImage, INITIAL_PROFILE.profileImage),
    aboutHeadline: { ...INITIAL_PROFILE.aboutHeadline, ...p.aboutHeadline },
    aboutIntro: { ...INITIAL_PROFILE.aboutIntro, ...p.aboutIntro },
    academicBackground: { ...INITIAL_PROFILE.academicBackground, ...p.academicBackground },
    interests: { ...INITIAL_PROFILE.interests, ...p.interests },
    careerGoals: { ...INITIAL_PROFILE.careerGoals, ...p.careerGoals },
    approach: { ...INITIAL_PROFILE.approach, ...p.approach },
    email: typeof p.email === 'string' && p.email.trim() ? p.email : INITIAL_PROFILE.email,
    location: { ...INITIAL_PROFILE.location, ...p.location },
    githubUrl: typeof p.githubUrl === 'string' ? p.githubUrl : INITIAL_PROFILE.githubUrl,
    linkedinUrl: typeof p.linkedinUrl === 'string' ? p.linkedinUrl : INITIAL_PROFILE.linkedinUrl,
  };
}

function mergeSettings(raw: unknown): SiteSettings {
  if (!raw || typeof raw !== 'object') return INITIAL_SETTINGS;
  const s = raw as Partial<SiteSettings>;
  return {
    ...INITIAL_SETTINGS,
    ...s,
    defaultLanguage: s.defaultLanguage === 'ar' ? 'ar' : 'en',
    defaultTheme: s.defaultTheme === 'light' ? 'light' : 'dark',
  };
}

function loadState(): PortfolioStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreState>;

    const projects = Array.isArray(parsed.projects)
      ? parsed.projects
          .filter((p): p is ProjectItem => Boolean(p && typeof p === 'object' && p.id && p.title))
          .map((p) => ({
            ...p,
            image: sanitizePersistedUrl(
              p.image,
              '/src/assets/images/project_churn_analytics_1798471096189.jpg'
            ),
            gallery: Array.isArray(p.gallery)
              ? p.gallery
                  .filter((g): g is string => typeof g === 'string' && isSafeImageSrc(g, { allowBlob: false }))
                  .map((g) => g.trim())
              : [],
            technologies: Array.isArray(p.technologies) ? p.technologies : [],
            problemStatement: {
              en: typeof p.problemStatement?.en === 'string' ? p.problemStatement.en : '',
              ar: typeof p.problemStatement?.ar === 'string' ? p.problemStatement.ar : '',
            },
            implementationDetails: {
              en:
                typeof p.implementationDetails?.en === 'string'
                  ? p.implementationDetails.en
                  : '',
              ar:
                typeof p.implementationDetails?.ar === 'string'
                  ? p.implementationDetails.ar
                  : '',
            },
            goals: {
              en: Array.isArray(p.goals?.en)
                ? p.goals.en.filter((item): item is string => typeof item === 'string')
                : [],
              ar: Array.isArray(p.goals?.ar)
                ? p.goals.ar.filter((item): item is string => typeof item === 'string')
                : [],
            },
            features: {
              en: Array.isArray(p.features?.en)
                ? p.features.en.filter((item): item is string => typeof item === 'string')
                : [],
              ar: Array.isArray(p.features?.ar)
                ? p.features.ar.filter((item): item is string => typeof item === 'string')
                : [],
            },
            results: {
              en: Array.isArray(p.results?.en)
                ? p.results.en.filter((item): item is string => typeof item === 'string')
                : [],
              ar: Array.isArray(p.results?.ar)
                ? p.results.ar.filter((item): item is string => typeof item === 'string')
                : [],
            },
          }))
      : INITIAL_PROJECTS;

    const certificates = Array.isArray(parsed.certificates)
      ? parsed.certificates
          .filter((c): c is CertificateItem => Boolean(c && typeof c === 'object' && c.id && c.name))
          .map((c) => ({
            ...c,
            image: sanitizePersistedUrl(
              c.image,
              '/src/assets/images/project_churn_analytics_1798471096189.jpg'
            ),
          }))
      : INITIAL_CERTIFICATES;

    // Filter out unsafe or expired blob: media entries so broken tiles never survive page reload
    const media = Array.isArray(parsed.media)
      ? parsed.media.filter(
          (m): m is MediaAsset =>
            Boolean(
              m &&
                typeof m === 'object' &&
                m.id &&
                typeof m.url === 'string' &&
                isSafeImageSrc(m.url, { allowBlob: false })
            )
        )
      : INITIAL_MEDIA;

    return {
      profile: mergeProfile(parsed.profile),
      projects,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.filter((k): k is SkillItem => Boolean(k && typeof k === 'object' && k.id && k.name))
        : INITIAL_SKILLS,
      certificates,
      education: Array.isArray(parsed.education)
        ? parsed.education.filter((e): e is EducationItem => Boolean(e && typeof e === 'object' && e.id && e.institution))
        : INITIAL_EDUCATION,
      media,
      settings: mergeSettings(parsed.settings),
      activity: Array.isArray(parsed.activity) ? parsed.activity : INITIAL_ACTIVITY,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortfolioStoreState>(() => loadState());
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const apiDatesRef = useRef<
    Record<string, { startDate?: string; endDate?: string | null; issueDate?: string | null }>
  >({});

  // Load site settings from Django API on startup.
  useEffect(() => {
    let isActive = true;

    type ApiSiteSettings = {
      site_title: string;
      site_tagline: string;
      default_language: string;
      default_theme: string;
      meta_description: string;
      meta_keywords: string;
      owner_email: string;
    };

    apiRequest<ApiSiteSettings>('/settings/')
      .then((apiSettings) => {
        if (!isActive || !apiSettings || typeof apiSettings !== 'object') return;
        setState((current) => ({
          ...current,
          settings: {
            siteTitle: apiSettings.site_title ?? '',
            siteTagline: apiSettings.site_tagline ?? '',
            defaultLanguage: apiSettings.default_language === 'ar' ? 'ar' : 'en',
            defaultTheme: apiSettings.default_theme === 'light' ? 'light' : 'dark',
            metaDescription: apiSettings.meta_description ?? '',
            metaKeywords: apiSettings.meta_keywords ?? '',
            ownerEmail: apiSettings.owner_email ?? '',
          },
        }));
        setSettingsLoaded(true);
      })
      .catch((error: unknown) => {
        console.warn('Could not load site settings from Django API; using local data.', error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Load projects on startup and again after an administrator signs in.
  useEffect(() => {
    let isActive = true;
    type ApiProject = {
      id: number; slug: string; title_en: string; title_ar: string; summary_en: string; summary_ar: string;
      description_en: string; description_ar: string; problem_statement_en: string; problem_statement_ar: string;
      goals_en: string[]; goals_ar: string[]; implementation_details_en: string; implementation_details_ar: string;
      features_en: string[]; features_ar: string[]; results_en: string[]; results_ar: string[];
      year: string; gallery: string[]; category: { name_en: string }; skills: Array<{ name_en: string }>;
      thumbnail: string | null; cover_image: string | null; github_url: string; demo_url: string; status: 'published' | 'draft'; is_featured: boolean;
    };
    const imageUrl = (value: string | null | undefined) => value ? new URL(value, API_ORIGIN).toString() : '';
    const loadProjects = async () => {
      try {
        const records = await apiRequest<ApiProject[]>('/projects/');
        if (!isActive || !Array.isArray(records)) return;
        if (records.length === 0) {
          setState((current) => ({ ...current, projects: [] }));
          return;
        }
        const mapped: ProjectItem[] = records.map((item) => ({
          id: String(item.id), slug: item.slug,
          title: { en: item.title_en, ar: item.title_ar || item.title_en },
          shortDescription: { en: item.summary_en || '', ar: item.summary_ar || item.summary_en || '' },
          fullDescription: { en: item.description_en || '', ar: item.description_ar || item.description_en || '' },
          problemStatement: { en: item.problem_statement_en || '', ar: item.problem_statement_ar || '' },
          goals: { en: item.goals_en || [], ar: item.goals_ar || [] },
          implementationDetails: { en: item.implementation_details_en || '', ar: item.implementation_details_ar || '' },
          features: { en: item.features_en || [], ar: item.features_ar || [] },
          results: { en: item.results_en || [], ar: item.results_ar || [] },
          category: (item.category?.name_en || 'Data Analysis') as ProjectCategory,
          technologies: (item.skills || []).map((skill) => skill.name_en),
          image: imageUrl(item.thumbnail || item.cover_image), gallery: (item.gallery || []).map((url) => imageUrl(url)),
          githubUrl: item.github_url || '', liveDemoUrl: item.demo_url || '',
          featured: item.is_featured, status: item.status, year: item.year || '', isSample: false,
        }));
        setState((current) => ({ ...current, projects: mapped }));
      } catch (error) {
        console.warn('Could not load projects from Django API; keeping current data.', error);
      }
    };
    const refresh = () => { void loadProjects(); };
    refresh();
    window.addEventListener('portfolio:refresh-projects', refresh);
    return () => {
      isActive = false;
      window.removeEventListener('portfolio:refresh-projects', refresh);
    };
  }, []);

  // Load skills from Django when the API has saved records.
  // Keep local sample data as a fallback while the database is empty or offline.
  useEffect(() => {
    let isActive = true;

    type ApiSkill = {
      id: number;
      name_en: string;
      name_ar: string;
      category: string;
      icon: string;
      display_order: number;
    };

    const categoryMap: Record<string, SkillItem['category']> = {
      programming: 'Programming Languages',
      data_analysis: 'Data Analysis',
      databases: 'Databases',
      data_visualization: 'Data Visualization',
      ai_ml: 'AI & Machine Learning',
      tools: 'Tools & Technologies',
    };

    apiRequest<ApiSkill[]>('/skills/')
      .then((apiSkills) => {
        if (!isActive || !Array.isArray(apiSkills)) return;

        const mappedSkills: SkillItem[] = apiSkills.map((skill) => ({
          id: String(skill.id),
          name: skill.name_en,
          category: categoryMap[skill.category] ?? 'Tools & Technologies',
          icon: skill.icon || 'Code2',
          order: skill.display_order,
        }));

        setState((current) => ({
          ...current,
          skills: mappedSkills,
        }));
      })
      .catch((error: unknown) => {
        console.warn('Could not load skills from Django API; using local data.', error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Load certificates from Django; keep sample content if the database is empty or unavailable.
  useEffect(() => {
    let isActive = true;

    type ApiCertificate = {
      id: number;
      title_en: string;
      title_ar: string;
      issuer: string;
      issue_date: string | null;
      credential_id: string;
      credential_url: string;
      image: string | null;
    };

    const mediaUrl = (value: string | null | undefined, fallback: string) => {
      if (!value) return fallback;
      try {
        return new URL(value, API_ORIGIN).toString();
      } catch {
        return fallback;
      }
    };

    apiRequest<ApiCertificate[]>('/certificates/')
      .then((apiCertificates) => {
        if (!isActive || !Array.isArray(apiCertificates)) return;

        const mappedCertificates: CertificateItem[] = apiCertificates.map((certificate) => {
          apiDatesRef.current[`cert:${certificate.id}`] = { issueDate: certificate.issue_date };
          return {
            id: String(certificate.id),
            name: {
              en: certificate.title_en,
              ar: certificate.title_ar || certificate.title_en,
            },
            organization: certificate.issuer,
            issueDate: displayYear(certificate.issue_date),
            credentialId: certificate.credential_id || '',
            verificationUrl: certificate.credential_url || '',
            image: mediaUrl(certificate.image, ''),
            isSample: false,
          };
        });

        setState((current) => ({
          ...current,
          certificates: mappedCertificates,
        }));
      })
      .catch((error: unknown) => {
        console.warn('Could not load certificates from Django API; using local data.', error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Load education records from Django; retain local sample education as a fallback.
  useEffect(() => {
    let isActive = true;

    type ApiEducation = {
      id: number; institution: string; institution_ar: string; degree_en: string; degree_ar: string;
      major_en: string; major_ar: string; location_en: string; location_ar: string;
      coursework_en: string[]; coursework_ar: string[]; description_en: string; description_ar: string;
      start_date: string; end_date: string | null; is_current: boolean; display_order: number;
    };

    apiRequest<ApiEducation[]>('/education/')
      .then((apiEducation) => {
        if (!isActive || !Array.isArray(apiEducation)) return;

        const mappedEducation: EducationItem[] = apiEducation.map((education) => {
          apiDatesRef.current[`edu:${education.id}`] = {
            startDate: education.start_date,
            endDate: education.end_date,
          };
          return {
            id: String(education.id),
            institution: {
              en: education.institution,
              ar: education.institution_ar || education.institution,
            },
            degree: {
              en: education.degree_en,
              ar: education.degree_ar || education.degree_en,
            },
            major: { en: education.major_en || '', ar: education.major_ar || education.major_en || '' },
            startDate: displayYear(education.start_date),
            endDate: education.is_current ? 'Present' : displayYear(education.end_date),
            location: { en: education.location_en || '', ar: education.location_ar || education.location_en || '' },
            description: {
              en: education.description_en || '',
              ar: education.description_ar || education.description_en || '',
            },
            coursework: { en: education.coursework_en || [], ar: education.coursework_ar || [] },
            order: education.display_order,
          };
        });

        setState((current) => ({
          ...current,
          education: mappedEducation,
        }));
      })
      .catch((error: unknown) => {
        console.warn('Could not load education from Django API; using local data.', error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Load the profile from Django when a profile record exists.
  useEffect(() => {
    let isActive = true;

    type ApiProfile = {
      full_name: string;
      full_name_ar: string;
      role_en: string;
      role_ar: string;
      bio_en: string;
      bio_ar: string;
      about_en: string;
      about_ar: string;
      about_intro_en: string;
      about_intro_ar: string;
      academic_background_en: string;
      academic_background_ar: string;
      interests_en: string;
      interests_ar: string;
      career_goals_en: string;
      career_goals_ar: string;
      approach_en: string;
      approach_ar: string;
      location_en: string;
      location_ar: string;
      email: string;
      github_url: string;
      linkedin_url: string;
      profile_image: string | null;
    };

    apiRequest<ApiProfile>('/profile/')
      .then((apiProfile) => {
        if (!isActive || !apiProfile || typeof apiProfile !== 'object') return;

        setState((current) => ({
          ...current,
          profile: {
            ...current.profile,
            fullName: {
              en: apiProfile.full_name || current.profile.fullName.en,
              ar: apiProfile.full_name_ar || current.profile.fullName.ar,
            },
            title: {
              en: apiProfile.role_en || current.profile.title.en,
              ar: apiProfile.role_ar || current.profile.title.ar,
            },
            heroDescription: {
              en: apiProfile.bio_en || current.profile.heroDescription.en,
              ar: apiProfile.bio_ar || current.profile.heroDescription.ar,
            },
            aboutHeadline: {
              en: apiProfile.about_en || current.profile.aboutHeadline.en,
              ar: apiProfile.about_ar || current.profile.aboutHeadline.ar,
            },
            aboutIntro: {
              en: apiProfile.about_intro_en || current.profile.aboutIntro.en,
              ar: apiProfile.about_intro_ar || current.profile.aboutIntro.ar,
            },
            academicBackground: {
              en: apiProfile.academic_background_en || current.profile.academicBackground.en,
              ar: apiProfile.academic_background_ar || current.profile.academicBackground.ar,
            },
            interests: {
              en: apiProfile.interests_en || current.profile.interests.en,
              ar: apiProfile.interests_ar || current.profile.interests.ar,
            },
            careerGoals: {
              en: apiProfile.career_goals_en || current.profile.careerGoals.en,
              ar: apiProfile.career_goals_ar || current.profile.careerGoals.ar,
            },
            approach: {
              en: apiProfile.approach_en || current.profile.approach.en,
              ar: apiProfile.approach_ar || current.profile.approach.ar,
            },
            location: {
              en: apiProfile.location_en || current.profile.location.en,
              ar: apiProfile.location_ar || current.profile.location.ar,
            },
            profileImage: apiProfile.profile_image
              ? new URL(apiProfile.profile_image, API_ORIGIN).toString()
              : current.profile.profileImage,
            email: apiProfile.email || current.profile.email,
            githubUrl: apiProfile.github_url || current.profile.githubUrl,
            linkedinUrl: apiProfile.linkedin_url || current.profile.linkedinUrl,
          },
        }));
      })
      .catch((error: unknown) => {
        console.warn('Could not load profile from Django API; using local data.', error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Load media library assets from Django while retaining bundled examples as a fallback.
  useEffect(() => {
    let isActive = true;

    type ApiMediaAsset = {
      id: number;
      name: string;
      url: string;
      content_type: MediaAsset['type'];
      size_bytes: number;
      folder: MediaAsset['folder'];
      uploaded_at: string;
    };

    const loadMedia = () => apiRequest<ApiMediaAsset[]>('/media/')
      .then((assets) => {
        if (!isActive || !Array.isArray(assets) || assets.length === 0) return;
        setState((current) => ({
          ...current,
          media: assets.map((asset) => ({
            id: String(asset.id),
            name: asset.name,
            url: asset.url,
            type: asset.content_type,
            sizeBytes: asset.size_bytes,
            uploadedAt: asset.uploaded_at.slice(0, 10),
            folder: asset.folder,
          })),
        }));
      })
      .catch((error: unknown) => {
        console.warn('Could not load media library from Django API; using local data.', error);
      });
    const refreshMedia = () => { void loadMedia(); };
    window.addEventListener('portfolio:refresh-media', refreshMedia);

    return () => {
      isActive = false;
      window.removeEventListener('portfolio:refresh-media', refreshMedia);
    };
  }, []);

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
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      action: { en, ar },
      target,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    ...current.slice(0, 7),
  ];

  const value: PortfolioContextValue = {
    ...state,
    settingsLoaded,
    updateProfile: async (next, imageFile) => {
      const formData = new FormData();
      formData.append('full_name', next.fullName.en.trim());
      formData.append('full_name_ar', next.fullName.ar.trim());
      formData.append('role_en', next.title.en.trim());
      formData.append('role_ar', next.title.ar.trim());
      formData.append('bio_en', next.heroDescription.en);
      formData.append('bio_ar', next.heroDescription.ar);
      formData.append('about_en', next.aboutHeadline.en);
      formData.append('about_ar', next.aboutHeadline.ar);
      formData.append('about_intro_en', next.aboutIntro.en);
      formData.append('about_intro_ar', next.aboutIntro.ar);
      formData.append('academic_background_en', next.academicBackground.en);
      formData.append('academic_background_ar', next.academicBackground.ar);
      formData.append('interests_en', next.interests.en);
      formData.append('interests_ar', next.interests.ar);
      formData.append('career_goals_en', next.careerGoals.en);
      formData.append('career_goals_ar', next.careerGoals.ar);
      formData.append('approach_en', next.approach.en);
      formData.append('approach_ar', next.approach.ar);
      formData.append('location_en', next.location.en);
      formData.append('location_ar', next.location.ar);
      formData.append('email', next.email.trim());
      formData.append('github_url', next.githubUrl.trim());
      formData.append('linkedin_url', next.linkedinUrl.trim());
      if (imageFile) formData.append('profile_image', imageFile);
      const saved = await apiUpload<{ profile_image: string | null }>('/profile/', 'PATCH', formData);
      const persisted = { ...next, profileImage: saved.profile_image ? new URL(saved.profile_image, API_ORIGIN).toString() : next.profileImage };
      setState((s) => ({ ...s, profile: persisted,
        activity: pushActivity(s.activity, 'Updated profile & About', 'تم تحديث الملف الشخصي', next.fullName.en) }));
    },
    upsertProject: async (project, imageFile, galleryFiles = [], removeMainImage = false) => {
      const categories = await apiRequest<Array<{ id: number; name_en: string }>>('/categories/');
      const category = categories.find((item) => item.name_en === project.category);
      if (!category) throw new Error('Project category was not found. Create it from the Categories section in the Admin Dashboard first.');
      const allSkills = await apiRequest<Array<{ id: number; name_en: string }>>('/skills/');
      const { skillIds, normalizedNames } = resolveProjectSkillIds(project.technologies, allSkills);
      const isExisting = /^\d+$/.test(project.id);
      const galleryUrls = project.gallery.filter((url) => !url.startsWith('blob:'));
      const newlyUploadedMediaIds: number[] = [];

      try {
        for (const file of galleryFiles) {
          const mediaForm = new FormData();
          mediaForm.append('file', file);
          mediaForm.append('folder', 'projects');
          mediaForm.append('name', file.name);
          const uploaded = await apiUpload<{ id: number; url: string }>('/media/', 'POST', mediaForm);
          newlyUploadedMediaIds.push(uploaded.id);
          galleryUrls.push(new URL(uploaded.url, API_ORIGIN).toString());
        }

        const formData = new FormData();
        const fields: Record<string, string> = {
          title_en: project.title.en, title_ar: project.title.ar, slug: project.slug,
          summary_en: project.shortDescription.en, summary_ar: project.shortDescription.ar,
          description_en: project.fullDescription.en, description_ar: project.fullDescription.ar,
          problem_statement_en: project.problemStatement.en, problem_statement_ar: project.problemStatement.ar,
          goals_en: JSON.stringify(project.goals.en), goals_ar: JSON.stringify(project.goals.ar),
          implementation_details_en: project.implementationDetails.en, implementation_details_ar: project.implementationDetails.ar,
          features_en: JSON.stringify(project.features.en), features_ar: JSON.stringify(project.features.ar),
          results_en: JSON.stringify(project.results.en), results_ar: JSON.stringify(project.results.ar),
          year: project.year, gallery: JSON.stringify(galleryUrls),
          category_id: String(category.id), github_url: project.githubUrl, demo_url: project.liveDemoUrl,
          status: project.status, is_featured: String(project.featured),
          remove_thumbnail: String(removeMainImage && !imageFile),
        };
        Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
        skillIds.forEach((id) => formData.append('skill_ids', String(id)));
        if (imageFile) formData.append('thumbnail', imageFile);

        const saved = await apiUpload<{ id: number; slug: string; thumbnail: string | null }>(
          isExisting ? `/projects/${encodeURIComponent(state.projects.find((p) => p.id === project.id)?.slug ?? project.slug)}/` : '/projects/',
          isExisting ? 'PATCH' : 'POST',
          formData
        );
        const persisted = {
          ...project, id: String(saved.id), slug: saved.slug,
          technologies: normalizedNames,
          image: saved.thumbnail ? new URL(saved.thumbnail, API_ORIGIN).toString() : '',
          gallery: galleryUrls, isSample: false,
        };
        setState((s) => {
          const exists = s.projects.some((p) => p.id === persisted.id || p.id === project.id);
          return {
            ...s,
            projects: exists
              ? s.projects.map((p) => p.id === project.id || p.id === persisted.id ? persisted : p)
              : [persisted, ...s.projects],
            activity: pushActivity(s.activity, exists ? 'Updated project' : 'Added new project', exists ? 'تم تعديل مشروع' : 'تمت إضافة مشروع جديد', project.title.en),
          };
        });
      } catch (error) {
        await Promise.allSettled(
          newlyUploadedMediaIds.map((id) => apiMutation<unknown>(`/media/${id}/`, 'DELETE'))
        );
        throw error;
      }
    },
    deleteProject: async (id) => {
      const found = state.projects.find((p) => p.id === id);
      if (/^\d+$/.test(id)) {
        const slug = found?.slug;
        if (!slug) throw new Error('Project slug is missing.');
        await apiMutation<unknown>(`/projects/${encodeURIComponent(slug)}/`, 'DELETE');
      }
      setState((s) => ({
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
        activity: pushActivity(s.activity, 'Deleted project', 'تم حذف مشروع', found?.title.en ?? id),
      }));
    },
    toggleProjectFeatured: async (id) => {
      const found = state.projects.find((p) => p.id === id);
      if (!found) return;
      if (!/^\d+$/.test(id)) throw new Error('Save this project to the database before changing its featured status.');
      await apiMutation<unknown>(`/projects/${encodeURIComponent(found.slug)}/`, 'PATCH', { is_featured: !found.featured });
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) => p.id === id ? { ...p, featured: !p.featured } : p),
        activity: pushActivity(s.activity, found.featured ? 'Unfeatured project' : 'Featured project', found.featured ? 'إلغاء تمييز مشروع' : 'تمييز مشروع', found.title.en),
      }));
    },
    upsertSkill: async (skill) => {
      const categoryMap: Record<SkillItem['category'], string> = {
        'Programming Languages': 'programming',
        'Data Analysis': 'data_analysis',
        Databases: 'databases',
        'Data Visualization': 'data_visualization',
        'AI & Machine Learning': 'ai_ml',
        'Tools & Technologies': 'tools',
      };
      const payload = {
        name_en: skill.name.trim(),
        category: categoryMap[skill.category],
        icon: skill.icon,
        display_order: skill.order,
      };
      const isExisting = /^\d+$/.test(skill.id);
      const saved = await apiMutation<{ id: number }>(
        isExisting ? `/skills/${skill.id}/` : '/skills/',
        isExisting ? 'PATCH' : 'POST',
        payload
      );
      const persisted = { ...skill, id: String(saved.id) };
      setState((s) => {
        const exists = s.skills.some((item) => item.id === skill.id || item.id === persisted.id);
        return {
          ...s,
          skills: exists
            ? s.skills.map((item) => item.id === skill.id || item.id === persisted.id ? persisted : item)
            : [...s.skills, persisted],
          activity: pushActivity(s.activity, exists ? 'Updated skill' : 'Added skill', exists ? 'تم تعديل مهارة' : 'تمت إضافة مهارة', skill.name),
        };
      });
    },
    deleteSkill: async (id) => {
      const found = state.skills.find((skill) => skill.id === id);
      if (/^\d+$/.test(id)) await apiMutation<unknown>(`/skills/${id}/`, 'DELETE');
      setState((s) => ({
        ...s,
        skills: s.skills.filter((skill) => skill.id !== id),
        activity: pushActivity(s.activity, 'Deleted skill', 'تم حذف مهارة', found?.name ?? id),
      }));
    },
    upsertCertificate: async (cert, imageFile) => {
      const isExisting = /^\d+$/.test(cert.id);
      const originalIssueDate = isExisting ? apiDatesRef.current[`cert:${cert.id}`]?.issueDate : null;
      const resolvedIssueDate = resolvePreservedDate(cert.issueDate, originalIssueDate) ?? '';
      const formData = new FormData();
      formData.append('title_en', cert.name.en.trim());
      formData.append('title_ar', cert.name.ar.trim());
      formData.append('issuer', cert.organization.trim());
      formData.append('issue_date', resolvedIssueDate);
      formData.append('credential_id', cert.credentialId.trim());
      formData.append('credential_url', cert.verificationUrl.trim());
      if (imageFile) formData.append('image', imageFile);
      const saved = await apiUpload<{ id: number; image: string | null; issue_date: string | null; credential_id: string }>(
        isExisting ? `/certificates/${cert.id}/` : '/certificates/',
        isExisting ? 'PATCH' : 'POST',
        formData
      );
      apiDatesRef.current[`cert:${saved.id}`] = { issueDate: saved.issue_date };
      const imageUrl = saved.image ? new URL(saved.image, API_ORIGIN).toString() : cert.image;
      const persisted = { ...cert, id: String(saved.id), image: imageUrl, issueDate: displayYear(saved.issue_date), credentialId: saved.credential_id ?? cert.credentialId.trim(), isSample: false };
      setState((s) => {
        const exists = s.certificates.some((item) => item.id === cert.id || item.id === persisted.id);
        return {
          ...s,
          certificates: exists
            ? s.certificates.map((item) => item.id === cert.id || item.id === persisted.id ? persisted : item)
            : [persisted, ...s.certificates],
          activity: pushActivity(s.activity, exists ? 'Updated certificate' : 'Added certificate', exists ? 'تم تعديل شهادة' : 'تمت إضافة شهادة', cert.name.en),
        };
      });
    },
    deleteCertificate: async (id) => {
      const found = state.certificates.find((certificate) => certificate.id === id);
      if (/^\d+$/.test(id)) await apiMutation<unknown>(`/certificates/${id}/`, 'DELETE');
      setState((s) => ({
        ...s,
        certificates: s.certificates.filter((certificate) => certificate.id !== id),
        activity: pushActivity(s.activity, 'Deleted certificate', 'تم حذف شهادة', found?.name.en ?? id),
      }));
    },
    upsertEducation: async (edu) => {
      const isExisting = /^\d+$/.test(edu.id);
      const originalDates = isExisting ? apiDatesRef.current[`edu:${edu.id}`] : undefined;
      const payload = {
        institution: edu.institution.en.trim(), institution_ar: edu.institution.ar.trim(),
        degree_en: edu.degree.en.trim(), degree_ar: edu.degree.ar.trim(),
        description_en: edu.description.en, description_ar: edu.description.ar,
        major_en: edu.major.en, major_ar: edu.major.ar, location_en: edu.location.en, location_ar: edu.location.ar,
        coursework_en: edu.coursework.en, coursework_ar: edu.coursework.ar,
        start_date: resolvePreservedDate(edu.startDate, originalDates?.startDate),
        end_date: resolvePreservedDate(edu.endDate, originalDates?.endDate),
        is_current: !edu.endDate.trim() || edu.endDate === 'Present', display_order: edu.order,
      };
      const saved = await apiMutation<{ id: number; start_date: string; end_date: string | null; is_current: boolean }>(
        isExisting ? `/education/${edu.id}/` : '/education/', isExisting ? 'PATCH' : 'POST', payload
      );
      apiDatesRef.current[`edu:${saved.id}`] = {
        startDate: saved.start_date,
        endDate: saved.end_date,
      };
      const persisted = { ...edu, id: String(saved.id), startDate: displayYear(saved.start_date), endDate: saved.is_current ? 'Present' : displayYear(saved.end_date) };
      setState((s) => {
        const exists = s.education.some((item) => item.id === edu.id || item.id === persisted.id);
        return { ...s, education: exists ? s.education.map((item) => item.id === edu.id || item.id === persisted.id ? persisted : item) : [...s.education, persisted],
          activity: pushActivity(s.activity, exists ? 'Updated education entry' : 'Added education entry', exists ? 'تم تعديل سجل التعليم' : 'تمت إضافة سجل تعليم', edu.institution.en) };
      });
    },
    deleteEducation: async (id) => {
      const found = state.education.find((item) => item.id === id);
      if (/^\d+$/.test(id)) await apiMutation<unknown>(`/education/${id}/`, 'DELETE');
      setState((s) => ({ ...s, education: s.education.filter((item) => item.id !== id),
        activity: pushActivity(s.activity, 'Deleted education entry', 'تم حذف سجل التعليم', found?.institution.en ?? id) }));
    },
    addMedia: async (file, folder) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', file.name);
      formData.append('folder', folder);
      const saved = await apiUpload<{
        id: number; name: string; url: string; content_type: MediaAsset['type'];
        size_bytes: number; folder: MediaAsset['folder']; uploaded_at: string;
      }>('/media/', 'POST', formData);
      const asset: MediaAsset = {
        id: String(saved.id),
        name: saved.name,
        url: saved.url,
        type: saved.content_type,
        sizeBytes: saved.size_bytes,
        uploadedAt: saved.uploaded_at.slice(0, 10),
        folder: saved.folder,
      };
      setState((s) => ({
        ...s,
        media: [asset, ...s.media],
        activity: pushActivity(s.activity, 'Uploaded media asset', 'تم رفع ملف وسائط', asset.name),
      }));
    },
    deleteMedia: async (id) => {
      const found = state.media.find((item) => item.id === id);
      if (/^\d+$/.test(id)) await apiMutation<unknown>(`/media/${id}/`, 'DELETE');
      setState((s) => ({
        ...s,
        media: s.media.filter((item) => item.id !== id),
        activity: pushActivity(s.activity, 'Deleted media asset', 'تم حذف ملف وسائط', found?.name ?? id),
      }));
    },
    updateSettings: async (next) => {
      const payload = {
        site_title: next.siteTitle.trim(),
        site_tagline: next.siteTagline.trim(),
        default_language: next.defaultLanguage,
        default_theme: next.defaultTheme,
        meta_description: next.metaDescription.trim(),
        meta_keywords: next.metaKeywords.trim(),
        owner_email: next.ownerEmail.trim(),
      };
      const saved = await apiMutation<{
        site_title: string;
        site_tagline: string;
        default_language: string;
        default_theme: string;
        meta_description: string;
        meta_keywords: string;
        owner_email: string;
      }>('/settings/', 'PATCH', payload);
      const persisted: SiteSettings = {
        siteTitle: saved.site_title ?? payload.site_title,
        siteTagline: saved.site_tagline ?? payload.site_tagline,
        defaultLanguage: saved.default_language === 'ar' ? 'ar' : 'en',
        defaultTheme: saved.default_theme === 'light' ? 'light' : 'dark',
        metaDescription: saved.meta_description ?? payload.meta_description,
        metaKeywords: saved.meta_keywords ?? payload.meta_keywords,
        ownerEmail: saved.owner_email ?? payload.owner_email,
      };
      setState((s) => ({
        ...s,
        settings: persisted,
        activity: pushActivity(s.activity, 'Saved site settings', 'تم حفظ إعدادات الموقع', persisted.siteTitle),
      }));
    },
    resetAllSampleData: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore restricted storage errors
      }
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
