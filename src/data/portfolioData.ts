import { LangMode, ThemeMode } from './siteContent';

export type ProjectCategory =
  | 'Data Analysis'
  | 'Machine Learning'
  | 'Data Visualization'
  | 'NLP & AI';

export type SkillCategory =
  | 'Programming Languages'
  | 'Data Analysis'
  | 'Databases'
  | 'Data Visualization'
  | 'AI & Machine Learning'
  | 'Tools & Technologies';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  problemStatement: LocalizedText;
  goals: { en: string[]; ar: string[] };
  implementationDetails: LocalizedText;
  features: { en: string[]; ar: string[] };
  results: { en: string[]; ar: string[] };
  category: ProjectCategory;
  technologies: string[];
  image: string;
  gallery: string[];
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
  status: 'published' | 'draft';
  year: string;
  isSample: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  order: number;
}

export interface CertificateItem {
  id: string;
  name: LocalizedText;
  organization: string;
  description: LocalizedText;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  image: string;
  isSample: boolean;
}

export interface EducationItem {
  id: string;
  institution: LocalizedText;
  degree: LocalizedText;
  major: LocalizedText;
  startDate: string;
  endDate: string;
  location: LocalizedText;
  description: LocalizedText;
  coursework: { en: string[]; ar: string[] };
  order: number;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  uploadedAt: string;
  folder: 'portraits' | 'projects' | 'certificates';
}

export interface ProfileData {
  fullName: LocalizedText;
  title: LocalizedText;
  heroDescription: LocalizedText;
  profileImage: string;
  aboutHeadline: LocalizedText;
  aboutIntro: LocalizedText;
  academicBackground: LocalizedText;
  interests: LocalizedText;
  careerGoals: LocalizedText;
  approach: LocalizedText;
  email: string;
  location: LocalizedText;
  githubUrl: string;
  linkedinUrl: string;
  whatsappUrl: string;
}

export interface SiteSettings {
  siteTitle: string;
  siteTagline: string;
  defaultLanguage: LangMode;
  defaultTheme: ThemeMode;
  metaDescription: string;
  metaKeywords: string;
  ownerEmail: string;
}

export interface ActivityEntry {
  id: string;
  action: LocalizedText;
  target: string;
  time: string;
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Data Analysis',
  'Machine Learning',
  'Data Visualization',
  'NLP & AI',
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Data Analysis',
  'Databases',
  'Data Visualization',
  'AI & Machine Learning',
  'Tools & Technologies',
];

export const CATEGORY_LABELS: Record<ProjectCategory | SkillCategory, LocalizedText> = {
  'Data Analysis': { en: 'Data Analysis', ar: 'تحليل البيانات' },
  'Machine Learning': { en: 'Machine Learning', ar: 'تعلّم الآلة' },
  'Data Visualization': { en: 'Data Visualization', ar: 'تصوّر البيانات' },
  'NLP & AI': { en: 'NLP & AI', ar: 'الذكاء الاصطناعي واللغة' },
  'Programming Languages': { en: 'Programming Languages', ar: 'لغات البرمجة' },
  Databases: { en: 'Databases', ar: 'قواعد البيانات' },
  'AI & Machine Learning': { en: 'AI & Machine Learning', ar: 'الذكاء الاصطناعي وتعلّم الآلة' },
  'Tools & Technologies': { en: 'Tools & Technologies', ar: 'الأدوات والتقنيات' },
};

export const INITIAL_SETTINGS: SiteSettings = {
  siteTitle: 'Youssef Elsayed — Data Science & AI Portfolio',
  siteTagline: 'Turning data into insights, and ideas into intelligent solutions.',
  defaultLanguage: 'en',
  defaultTheme: 'dark',
  metaDescription:
    'Personal portfolio of Youssef Elsayed, Computer Science student specializing in Data Science & Artificial Intelligence at Alexandria National University.',
  metaKeywords: 'Youssef Elsayed, Data Science, Artificial Intelligence, Python, SQL, Power BI, Portfolio',
  ownerEmail: 'elsayedyoussef674@gmail.com',
};

export const INITIAL_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act-1',
    action: { en: 'Published sample project', ar: 'تم نشر مشروع نموذجي' },
    target: 'Customer Retention & Churn Analytics',
    time: 'Today',
  },
  {
    id: 'act-2',
    action: { en: 'Updated portrait reveal assets', ar: 'تم تحديث صور العرض التفاعلي' },
    target: 'Hero Section',
    time: 'Today',
  },
  {
    id: 'act-3',
    action: { en: 'Saved draft project', ar: 'تم حفظ مسودة مشروع' },
    target: 'Arabic Feedback Sentiment Explorer',
    time: 'Yesterday',
  },
  {
    id: 'act-4',
    action: { en: 'Verified education profile', ar: 'تم تحديث بيانات التعليم' },
    target: 'Alexandria National University',
    time: '2 days ago',
  },
];


// Categories created in the dashboard have no built-in label, so fall back to their name.
export function categoryLabel(name: string, lang: 'en' | 'ar'): string {
  return (CATEGORY_LABELS as Partial<Record<string, LocalizedText>>)[name]?.[lang] ?? name;
}
