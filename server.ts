import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];

const SESSION_COOKIE = 'ye_session';
const CSRF_COOKIE = 'csrftoken';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

// ---------------------------------------------------------------------------
// Types (matching Django REST serializer shapes)
// ---------------------------------------------------------------------------

interface ProfileRecord {
  id: number;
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
  whatsapp_url: string;
  profile_image: string | null;
  resume: string | null;
  updated_at: string;
}

interface SiteSettingsRecord {
  id: number;
  site_title: string;
  site_tagline: string;
  default_language: 'en' | 'ar';
  default_theme: 'dark' | 'light';
  meta_description: string;
  meta_keywords: string;
  owner_email: string;
  updated_at: string;
}

interface CategoryRecord {
  id: number;
  name_en: string;
  name_ar: string;
  slug: string;
  display_order: number;
}

type SkillCategoryCode =
  | 'programming'
  | 'data_analysis'
  | 'databases'
  | 'data_visualization'
  | 'ai_ml'
  | 'tools';

interface SkillRecord {
  id: number;
  name_en: string;
  name_ar: string;
  category: SkillCategoryCode;
  icon: string;
  display_order: number;
}

interface ProjectRecord {
  id: number;
  title_en: string;
  title_ar: string;
  slug: string;
  summary_en: string;
  summary_ar: string;
  description_en: string;
  description_ar: string;
  problem_statement_en: string;
  problem_statement_ar: string;
  goals_en: string[];
  goals_ar: string[];
  implementation_details_en: string;
  implementation_details_ar: string;
  features_en: string[];
  features_ar: string[];
  results_en: string[];
  results_ar: string[];
  year: string;
  gallery: string[];
  category_id: number;
  skill_ids: number[];
  thumbnail: string | null;
  cover_image: string | null;
  github_url: string;
  demo_url: string;
  status: 'draft' | 'published';
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

interface CertificateRecord {
  id: number;
  title_en: string;
  title_ar: string;
  issuer: string;
  description_en: string;
  description_ar: string;
  issue_date: string | null;
  credential_id: string;
  credential_url: string;
  image: string | null;
  created_at: string;
}

interface EducationRecord {
  id: number;
  institution: string;
  institution_ar: string;
  degree_en: string;
  degree_ar: string;
  description_en: string;
  description_ar: string;
  major_en: string;
  major_ar: string;
  location_en: string;
  location_ar: string;
  coursework_en: string[];
  coursework_ar: string[];
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  display_order: number;
}

interface MediaAssetRecord {
  id: number;
  name: string;
  url: string;
  content_type: 'image/jpeg' | 'image/png' | 'image/webp';
  size_bytes: number;
  folder: 'portraits' | 'projects' | 'certificates';
  uploaded_at: string;
  storageKey?: string;
}

interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface StoredFile {
  buffer: Buffer;
  contentType: string;
}

// ---------------------------------------------------------------------------
// In-memory store seeded from backend/portfolio/management/commands/seed_portfolio.py
// and src/data/portfolioData.ts sample showcase records
// ---------------------------------------------------------------------------

const nowIso = () => new Date().toISOString();

const uploadedFiles = new Map<string, StoredFile>();
const sessions = new Map<string, { username: string; createdAt: number }>();
const rateBuckets = new Map<string, number[]>();

let nextCategoryId = 5;
let nextSkillId = 13;
let nextProjectId = 5;
let nextCertificateId = 4;
let nextEducationId = 2;
let nextMediaId = 7;
let nextMessageId = 1;

const profile: ProfileRecord = {
  id: 1,
  full_name: 'Youssef Elsayed',
  full_name_ar: 'يوسف السيد',
  role_en: 'Data Science & AI Student',
  role_ar: 'طالب علم البيانات والذكاء الاصطناعي',
  bio_en: 'Turning data into insights, and ideas into intelligent solutions.',
  bio_ar: 'أحوّل البيانات إلى رؤى واضحة، والأفكار إلى حلول ذكية.',
  about_en: "I'm Youssef Elsayed, a Data Science & AI student building practical, human-centered digital systems.",
  about_ar: 'أنا يوسف السيد، طالب في علم البيانات والذكاء الاصطناعي أبني أنظمة وتجارب رقمية عملية.',
  about_intro_en:
    'I am a Computer Science student specializing in Data Science and Artificial Intelligence at Alexandria National University, Egypt. I enjoy bridging analytical rigor with thoughtful product interfaces so data stories remain clear and actionable.',
  about_intro_ar:
    'أنا طالب علوم حاسوب متخصص في علم البيانات والذكاء الاصطناعي بجامعة الإسكندرية الأهلية في مصر. أستمتع بالجمع بين الدقة التحليلية وتصميم الواجهات المدروس حتى تكون نتائج البيانات واضحة وقابلة للتنفيذ.',
  academic_background_en:
    'My academic path centers on programming foundations, statistical thinking, relational databases, data wrangling, and core machine learning concepts — reinforced through hands-on analysis and small applied prototypes.',
  academic_background_ar:
    'يرتكز مساري الأكاديمي على أساسيات البرمجة، والتفكير الإحصائي، وقواعد البيانات العلائقية، وتنظيف البيانات، ومفاهيم تعلّم الآلة الأساسية — مع التطبيق العملي عبر التحليل والنماذج الأولية.',
  interests_en:
    'Exploratory data analysis, business intelligence dashboards, applied machine learning, natural language processing for Arabic content, and crafting minimal interactive web experiences.',
  interests_ar:
    'تحليل البيانات الاستكشافي، ولوحات ذكاء الأعمال، وتطبيقات تعلّم الآلة، ومعالجة اللغة العربية طبيعياً، وبناء تجارب ويب تفاعلية حديثة وبسيطة.',
  career_goals_en:
    'Building a focused career in Data Science & AI through meaningful internships, collaborative engineering teams, and freelance data or web projects that solve concrete real-world problems.',
  career_goals_ar:
    'بناء مسيرة مهنية مركزة في علم البيانات والذكاء الاصطناعي من خلال فرص تدريب جادة، والعمل ضمن فرق هندسية متعاونة، ومشاريع حرة تحل مشكلات واقعية ملموسة.',
  approach_en:
    'Start by framing the real question, validate the data quality before modeling, keep architectures maintainable, and communicate findings visually so anyone — technical or non-technical — can make better decisions.',
  approach_ar:
    'أبدأ بصياغة السؤال الحقيقي، وأتحقق من جودة البيانات قبل النمذجة، وأحافظ على بساطة الحلول وقابليتها للصيانة، وأعرض النتائج بصرياً بوضوح ليسهل اتخاذ القرار.',
  location_en: 'Alexandria, Egypt',
  location_ar: 'الإسكندرية، مصر',
  email: 'elsayedyoussef674@gmail.com',
  github_url: 'https://github.com/elsayedyoussef674-tech',
  linkedin_url: '',
  whatsapp_url: '',
  profile_image: '/assets/aistudio/image_fa7b524f.png',
  resume: null,
  updated_at: nowIso(),
};

const siteSettings: SiteSettingsRecord = {
  id: 1,
  site_title: 'Youssef Elsayed — Data Science & AI Portfolio',
  site_tagline: 'Turning data into insights, and ideas into intelligent solutions.',
  default_language: 'en',
  default_theme: 'dark',
  meta_description:
    'Personal portfolio of Youssef Elsayed, Computer Science student specializing in Data Science & Artificial Intelligence at Alexandria National University.',
  meta_keywords:
    'Youssef Elsayed, Data Science, Artificial Intelligence, Python, SQL, Power BI, Portfolio',
  owner_email: 'elsayedyoussef674@gmail.com',
  updated_at: nowIso(),
};

const categories: CategoryRecord[] = [
  { id: 1, name_en: 'Data Analysis', name_ar: 'تحليل البيانات', slug: 'data-analysis', display_order: 1 },
  { id: 2, name_en: 'Machine Learning', name_ar: 'تعلّم الآلة', slug: 'machine-learning', display_order: 2 },
  { id: 3, name_en: 'Data Visualization', name_ar: 'تصوّر البيانات', slug: 'data-visualization', display_order: 3 },
  { id: 4, name_en: 'NLP & AI', name_ar: 'الذكاء الاصطناعي واللغة', slug: 'nlp-ai', display_order: 4 },
];

const skills: SkillRecord[] = [
  { id: 1, name_en: 'Python', name_ar: '', category: 'programming', icon: 'Code2', display_order: 1 },
  { id: 2, name_en: 'SQL', name_ar: '', category: 'programming', icon: 'Terminal', display_order: 2 },
  { id: 3, name_en: 'Pandas', name_ar: '', category: 'data_analysis', icon: 'Table2', display_order: 1 },
  { id: 4, name_en: 'NumPy', name_ar: '', category: 'data_analysis', icon: 'Sigma', display_order: 2 },
  { id: 5, name_en: 'MySQL', name_ar: '', category: 'databases', icon: 'Database', display_order: 1 },
  { id: 6, name_en: 'Matplotlib', name_ar: '', category: 'data_visualization', icon: 'LineChart', display_order: 1 },
  { id: 7, name_en: 'Seaborn', name_ar: '', category: 'data_visualization', icon: 'BarChart3', display_order: 2 },
  { id: 8, name_en: 'Power BI', name_ar: '', category: 'data_visualization', icon: 'PieChart', display_order: 3 },
  { id: 9, name_en: 'Machine Learning Foundations', name_ar: '', category: 'ai_ml', icon: 'BrainCircuit', display_order: 1 },
  { id: 10, name_en: 'Exploratory Modeling', name_ar: '', category: 'ai_ml', icon: 'Sparkles', display_order: 2 },
  { id: 11, name_en: 'Git', name_ar: '', category: 'tools', icon: 'GitBranch', display_order: 1 },
  { id: 12, name_en: 'GitHub', name_ar: '', category: 'tools', icon: 'Github', display_order: 2 },
];

const projects: ProjectRecord[] = [
  {
    id: 1,
    slug: 'customer-churn-analytics',
    title_en: 'Customer Retention & Churn Analytics',
    title_ar: 'تحليل الاحتفاظ بالعملاء ومعدل التسرب',
    summary_en: 'Sample project exploring subscription retention cohorts, SQL segmentation, and predictive churn indicators.',
    summary_ar: 'مشروع نموذجي لاستكشاف شرائح احتفاظ العملاء، والتقسيم باستخدام SQL، ومؤشرات التنبؤ بتسرب المشتركين.',
    description_en:
      'This sample showcase demonstrates an end-to-end exploratory and reporting pipeline designed to understand why customers disengage from a subscription product. Raw transaction logs are cleaned in Python, aggregated into cohort tables using SQL, and visualized with retention curves and segment breakdowns.',
    description_ar:
      'يستعرض هذا المشروع النموذجي خط عمل متكامل لتحليل البيانات وإعداد التقارير لفهم أسباب تراجع تفاعل المشتركين. تتم معالجة السجلات باستخدام بايثون، وتجميعها في جداول شرائح عبر SQL، ثم عرضها برسوم بيانية واضحة.',
    problem_statement_en:
      'Subscription teams often notice revenue decline months after disengagement begins. Without cohort visibility and behavioral signals, retention campaigns target the wrong customers.',
    problem_statement_ar:
      'تلاحظ فرق الاشتراكات تراجع الإيرادات بعد بدء انسحاب العملاء بفترة، ومن دون رؤية واضحة للشرائح وسلوك الاستخدام تفشل حملات الاحتفاظ في استهداف الفئات الصحيحة.',
    goals_en: [
      'Clean and unify multi-table billing and activity logs.',
      'Measure monthly cohort retention across contract plans.',
      'Surface high-priority churn indicators for non-technical stakeholders.',
    ],
    goals_ar: [
      'تنظيف وتوحيد جداول الفوترة وسجلات النشاط.',
      'قياس نسبة الاحتفاظ الشهري لكل شريحة وباقة اشتراك.',
      'إبراز أهم مؤشرات احتمالية التسرب بأسلوب واضح لمتخذي القرار.',
    ],
    implementation_details_en:
      'Structured using modular Jupyter notebooks with Pandas for missing-value handling and feature engineering, SQL views for cohort calculation, and clean Seaborn/Matplotlib visual summaries designed to transition into Power BI.',
    implementation_details_ar:
      'تم التنظيم عبر دفاتر Jupyter باستخدام Pandas لمعالجة القيم المفقودة وبناء الخصائص، ومشاهد SQL لحساب الشرائح، ورسوم Seaborn وMatplotlib مهيأة للتحويل إلى لوحة Power BI.',
    features_en: [
      'Interactive cohort retention curve layout',
      'Contract length and tenure segmentation',
      'Automated data quality validation summary',
      'Exportable SQL reporting queries',
    ],
    features_ar: [
      'عرض واضح لمنحنيات الاحتفاظ عبر الشرائح',
      'تقسيم حسب نوع العقد ومدة الاشتراك',
      'ملخص آلي للتحقق من جودة البيانات',
      'استعلامات SQL قابلة لإعادة الاستخدام',
    ],
    results_en: [
      'Sample placeholder outcome — ready to replace with verified metrics from the final repository.',
      'Demonstrates clear communication of analytical findings through storytelling visuals.',
    ],
    results_ar: [
      'نتيجة نموذجية مؤقتة — جاهزة للاستبدال بالنتائج الفعلية من المشروع الحقيقي.',
      'تُبرز أسلوب عرض الرؤى التحليلية بلغة بصرية واضحة ومنظمة.',
    ],
    category_id: 1,
    skill_ids: [1, 2, 3, 7, 5],
    thumbnail: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    cover_image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    gallery: [
      '/src/assets/images/project_churn_analytics_1798471096189.jpg',
      '/src/assets/images/project_sales_bi_1798471096817.jpg',
    ],
    github_url: 'https://github.com/elsayedyoussef674-tech',
    demo_url: '',
    status: 'published',
    is_featured: true,
    year: '2026',
    display_order: 1,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 2,
    slug: 'coastal-traffic-flow-predictor',
    title_en: 'Urban Traffic Flow Forecasting',
    title_ar: 'التنبؤ بحركة المرور الحضرية',
    summary_en: 'Sample AI & ML concept predicting peak congestion patterns along coastal intersections using time-series modeling.',
    summary_ar: 'مشروع نموذجي للذكاء الاصطناعي للتنبؤ بأوقات الذروة والازدحام في التقاطعات الساحلية باستخدام السلاسل الزمنية.',
    description_en:
      'A conceptual machine learning showcase illustrating how temporal sensor data, weather features, and weekday patterns can be modeled to forecast congestion windows before they peak along major coastal corridors.',
    description_ar:
      'عرض نموذجي يوضح كيف يمكن نمذجة بيانات الحركة الزمنية وعوامل الطقس وأيام الأسبوع للتنبؤ بالازدحام قبل حدوثه على المحاور الساحلية الرئيسية.',
    problem_statement_en:
      'Reactive traffic monitoring shows congestion only after queues form. Short-horizon forecasts allow smarter signal timing and commuter routing.',
    problem_statement_ar:
      'تُظهر أنظمة المراقبة التقليدية الازدحام بعد تشكّله بالفعل، بينما تساعد التنبؤات القصيرة المدى على تحسين توقيت الإشارات وتنظيم الحركة.',
    goals_en: [
      'Structure hourly flow data into clean supervised learning windows.',
      'Compare baseline statistical forecasts against gradient-boosted models.',
      'Visualize corridor trajectories cleanly on dark editorial maps.',
    ],
    goals_ar: [
      'تنظيم بيانات التدفق بالساعة في نوافذ تعلم خاضع للإشراف.',
      'مقارنة النماذج الإحصائية المرجعية بنماذج تعلّم الآلة.',
      'عرض مسارات الحركة بوضوح بصري داخل خرائط ليلية هادئة.',
    ],
    implementation_details_en:
      'Built around Python time-series preprocessing pipelines with NumPy and Pandas, cyclical hour/day encoding, lag-feature generation, and clean Matplotlib error residual plots.',
    implementation_details_ar:
      'يعتمد على بايثون وNumPy وPandas لمعالجة السلاسل الزمنية، وترميز الساعات والأيام بشكل دوري، وبناء خصائص التأخير الزمني، مع رسوم تحليل الأخطاء عبر Matplotlib.',
    features_en: [
      'Peak-hour congestion horizon preview',
      'Cyclical temporal feature pipeline',
      'Residual & baseline comparison visuals',
      'Lightweight modular evaluation script',
    ],
    features_ar: [
      'توقّع أفق الازدحام خلال ساعات الذروة',
      'معالجة خصائص زمنية دورية منظمة',
      'مقارنات بصرية مع النماذج المرجعية',
      'وحدات تقييم قابلة لإعادة الاستخدام',
    ],
    results_en: [
      'Sample placeholder case study — metrics will be added once verified datasets are finalized.',
    ],
    results_ar: ['دراسة حالة نموذجية — ستُضاف المؤشرات الرقمية بعد استكمال البيانات الفعلية.'],
    category_id: 2,
    skill_ids: [1, 4, 3, 6],
    thumbnail: '/src/assets/images/project_traffic_ai_1798471096931.jpg',
    cover_image: '/src/assets/images/project_traffic_ai_1798471096931.jpg',
    gallery: [
      '/src/assets/images/project_traffic_ai_1798471096931.jpg',
      '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    ],
    github_url: 'https://github.com/elsayedyoussef674-tech',
    demo_url: '',
    status: 'published',
    is_featured: true,
    year: '2026',
    display_order: 2,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 3,
    slug: 'retail-sales-intelligence',
    title_en: 'Retail Sales Intelligence Dashboard',
    title_ar: 'لوحة ذكاء مبيعات التجزئة',
    summary_en: 'Sample Power BI & SQL executive reporting interface tracking regional revenue, seasonality, and product mix.',
    summary_ar: 'لوحة تقارير نموذجية باستخدام Power BI وSQL لمتابعة المبيعات الإقليمية والموسمية وتنوع المنتجات.',
    description_en:
      'Designed as a clean editorial BI showcase, this sample project connects structured MySQL star-schema sales tables to a minimal executive dashboard focused on clarity, fast filtering, and revenue drill-downs.',
    description_ar:
      'صُمم هذا المشروع النموذجي لربط جداول مبيعات منظمة في MySQL بلوحة تقارير تنفيذية بسيطة تركز على الوضوح وسرعة التصفية وتحليل الأداء.',
    problem_statement_en:
      'Raw spreadsheets spread across departments slow down weekly sales reviews and obscure regional performance trends.',
    problem_statement_ar:
      'تُبطئ ملفات الجداول الموزعة بين الأقسام اجتماعات المتابعة الأسبوعية وتخفي اتجاهات الأداء الإقليمية.',
    goals_en: [
      'Model relational orders, products, and branches in a clean star schema.',
      'Replace dense spreadsheet walls with focused executive views.',
      'Enable slice-and-dice comparisons across time and category.',
    ],
    goals_ar: [
      'نمذجة جداول الطلبات والمنتجات والفروع بنموذج نجمي واضح.',
      'استبدال الجداول المكدسة بعروض تنفيذية مركزة وواضحة.',
      'إتاحة المقارنات السريعة حسب الزمن والفئة.',
    ],
    implementation_details_en:
      'SQL transformation layer in MySQL feeds Power BI DAX measures for period-over-period variance, margin analysis, and top-performing category breakdown.',
    implementation_details_ar:
      'تغذي طبقة التحويل في MySQL مؤشرات Power BI لحساب التغير بين الفترات وتحليل الهوامش وأعلى الفئات أداءً.',
    features_en: [
      'Star-schema relational database design',
      'Clean dark-mode executive visual hierarchy',
      'Regional and category cross-filtering',
      'Seasonality trend comparisons',
    ],
    features_ar: [
      'تصميم قاعدة بيانات علائقية بنموذج نجمي',
      'هوية بصرية تنفيذية هادئة ومقروءة',
      'تصفية متقاطعة حسب المنطقة والفئة',
      'مقارنة الاتجاهات الموسمية عبر الزمن',
    ],
    results_en: [
      'Sample placeholder dashboard showcase — editable directly from the Admin Projects panel.',
    ],
    results_ar: ['نموذج عرض توضيحي — قابل للتعديل مباشرة من لوحة التحكم.'],
    category_id: 3,
    skill_ids: [8, 2, 5, 3],
    thumbnail: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    cover_image: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    gallery: [
      '/src/assets/images/project_sales_bi_1798471096817.jpg',
      '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    ],
    github_url: 'https://github.com/elsayedyoussef674-tech',
    demo_url: '',
    status: 'published',
    is_featured: true,
    year: '2026',
    display_order: 3,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 4,
    slug: 'arabic-sentiment-explorer',
    title_en: 'Arabic Feedback Sentiment Explorer',
    title_ar: 'مستكشف مشاعر الآراء العربية',
    summary_en: 'Sample NLP draft exploring text normalization, dialect handling, and sentiment polarity classification for Arabic reviews.',
    summary_ar: 'مسودة مشروع نموذجي لمعالجة اللغة الطبيعية تستكشف تطبيع النصوص العربية وتصنيف مشاعر المراجعات.',
    description_en:
      'An exploratory natural language processing concept focused on handling Arabic diacritics, normalization challenges, and colloquial review phrasing to surface positive, neutral, and negative feedback themes.',
    description_ar:
      'مشروع استكشافي في معالجة اللغة الطبيعية يركز على التشكيل وتطبيع النصوص واللهجات العامية لتصنيف المراجعات إلى إيجابية ومحايدة وسلبية.',
    problem_statement_en:
      'Standard English-centric text pipelines struggle with Arabic morphology, spelling variants, and mixed dialect expressions.',
    problem_statement_ar:
      'تواجه أدوات تحليل النص الموجهة للإنجليزية صعوبات مع تصريف اللغة العربية وتباين الإملاء والتعبيرات العامية.',
    goals_en: [
      'Build a lightweight Arabic text cleaning and normalization step.',
      'Evaluate polarity classification baselines cleanly.',
      'Present readable topic insights in an RTL-first interface.',
    ],
    goals_ar: [
      'بناء خطوة خفيفة لتنظيف وتطبيع النصوص العربية.',
      'تقييم النماذج الأساسية لتصنيف المشاعر.',
      'عرض النتائج في واجهة عربية أصلية من اليمين إلى اليسار.',
    ],
    implementation_details_en:
      'Draft architecture pairing Python preprocessing utilities, regex normalization rules, Pandas labeling workflows, and Git versioned experiment logs.',
    implementation_details_ar:
      'تصور أولي يجمع بين معالجة النصوص في بايثون، وقواعد التطبيع، وتنظيم البيانات عبر Pandas، وتوثيق التجارب باستخدام Git.',
    features_en: [
      'Arabic text normalization rules',
      'Polarity breakdown visualization',
      'Structured labeling checklist',
      'Git-versioned experiment notes',
    ],
    features_ar: [
      'قواعد تنظيف وتطبيع للنص العربي',
      'تصور بصري لتوزيع الآراء',
      'قائمة منظمة لتصنيف البيانات',
      'توثيق التجارب عبر Git',
    ],
    results_en: [
      'Draft concept — marked as Draft in the Admin Dashboard until implementation completes.',
    ],
    results_ar: ['مسودة قيد التطوير — محفوظة كمسودة في لوحة التحكم حتى اكتمال التنفيذ.'],
    category_id: 4,
    skill_ids: [1, 3, 4, 11, 12],
    thumbnail: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    cover_image: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    gallery: ['/src/assets/images/project_arabic_nlp_1798471096736.jpg'],
    github_url: 'https://github.com/elsayedyoussef674-tech',
    demo_url: '',
    status: 'draft',
    is_featured: false,
    year: '2026',
    display_order: 4,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
];

const certificates: CertificateRecord[] = [
  {
    id: 1,
    title_en: 'Data Analysis with Python (Sample Entry)',
    title_ar: 'تحليل البيانات باستخدام بايثون (سجل نموذجي)',
    issuer: 'Placeholder Organization',
    description_en: '',
    description_ar: '',
    issue_date: '2026-01-01',
    credential_id: 'SAMPLE-001',
    credential_url: '',
    image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    created_at: nowIso(),
  },
  {
    id: 2,
    title_en: 'SQL & Relational Databases (Sample Entry)',
    title_ar: 'SQL وقواعد البيانات العلائقية (سجل نموذجي)',
    issuer: 'Placeholder Organization',
    description_en: '',
    description_ar: '',
    issue_date: '2026-01-01',
    credential_id: 'SAMPLE-002',
    credential_url: '',
    image: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    created_at: nowIso(),
  },
  {
    id: 3,
    title_en: 'Introduction to Machine Learning (Sample Entry)',
    title_ar: 'مقدمة في تعلّم الآلة (سجل نموذجي)',
    issuer: 'Placeholder Organization',
    description_en: '',
    description_ar: '',
    issue_date: '2026-01-01',
    credential_id: 'SAMPLE-003',
    credential_url: '',
    image: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    created_at: nowIso(),
  },
];

const education: EducationRecord[] = [
  {
    id: 1,
    institution: 'Alexandria National University',
    institution_ar: 'جامعة الإسكندرية الأهلية',
    degree_en: "Bachelor's Degree in Computer Science",
    degree_ar: 'بكالوريوس علوم الحاسوب',
    major_en: 'Data Science & Artificial Intelligence',
    major_ar: 'علم البيانات والذكاء الاصطناعي',
    location_en: 'Alexandria, Egypt',
    location_ar: 'الإسكندرية، مصر',
    description_en:
      'Focused undergraduate program combining core computer science principles with statistical reasoning, database design, data analysis, and modern artificial intelligence.',
    description_ar:
      'برنامج جامعي يجمع بين أساسيات علوم الحاسوب والتفكير الإحصائي وتصميم قواعد البيانات وتحليل البيانات ومفاهيم الذكاء الاصطناعي الحديثة.',
    coursework_en: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Probability & Statistics',
      'Data Analysis & Visualization',
      'Machine Learning Fundamentals',
      'Object-Oriented Programming',
    ],
    coursework_ar: [
      'هياكل البيانات والخوارزميات',
      'نظم إدارة قواعد البيانات',
      'الاحتمالات والإحصاء',
      'تحليل وتصوّر البيانات',
      'أساسيات تعلّم الآلة',
      'البرمجة كائنية التوجه',
    ],
    start_date: '2024-09-01',
    end_date: null,
    is_current: true,
    display_order: 1,
  },
];

const mediaAssets: MediaAssetRecord[] = [
  {
    id: 1,
    name: 'youssef-hero-portrait.png',
    url: '/assets/aistudio/image_fa7b524f.png',
    content_type: 'image/png',
    size_bytes: 1840200,
    folder: 'portraits',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'youssef-robot-reveal.png',
    url: '/assets/aistudio/image_a68e7a83.png',
    content_type: 'image/png',
    size_bytes: 2145900,
    folder: 'portraits',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
  {
    id: 3,
    name: 'project-churn-analytics.jpg',
    url: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    content_type: 'image/jpeg',
    size_bytes: 642000,
    folder: 'projects',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
  {
    id: 4,
    name: 'project-traffic-ai.jpg',
    url: '/src/assets/images/project_traffic_ai_1798471096931.jpg',
    content_type: 'image/jpeg',
    size_bytes: 798400,
    folder: 'projects',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
  {
    id: 5,
    name: 'project-sales-bi.jpg',
    url: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    content_type: 'image/jpeg',
    size_bytes: 583100,
    folder: 'projects',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
  {
    id: 6,
    name: 'project-arabic-nlp.jpg',
    url: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    content_type: 'image/jpeg',
    size_bytes: 615300,
    folder: 'projects',
    uploaded_at: '2026-12-28T00:00:00.000Z',
  },
];

const contactMessages: ContactMessageRecord[] = [];

// ---------------------------------------------------------------------------
// Cookie, CSRF, Auth & Validation Helpers
// ---------------------------------------------------------------------------

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function setCookie(
  res: Response,
  name: string,
  value: string,
  options: { httpOnly?: boolean; maxAge?: number } = {}
): void {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'SameSite=Lax'];
  if (options.httpOnly) parts.push('HttpOnly');
  if (typeof options.maxAge === 'number') parts.push(`Max-Age=${options.maxAge}`);
  if (process.env.SECURE_COOKIES === 'true') parts.push('Secure');
  const existing = res.getHeader('Set-Cookie');
  const list = Array.isArray(existing)
    ? existing.map(String)
    : existing
      ? [String(existing)]
      : [];
  res.setHeader('Set-Cookie', [...list, parts.join('; ')]);
}

function getOrIssueCsrfToken(req: Request, res: Response): string {
  const existing = parseCookies(req)[CSRF_COOKIE];
  if (existing && existing.length >= 16) return existing;
  const token = crypto.randomBytes(24).toString('hex');
  setCookie(res, CSRF_COOKIE, token, { maxAge: 60 * 60 * 24 * 7 });
  return token;
}

function verifyCsrf(req: Request, res: Response, next: NextFunction): void {
  const cookies = parseCookies(req);
  const cookieToken = cookies[CSRF_COOKIE];
  const headerToken = req.get('X-CSRFToken');
  if (!cookieToken || !headerToken) {
    res.status(403).json({ detail: 'CSRF verification failed.' });
    return;
  }
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(403).json({ detail: 'CSRF verification failed.' });
    return;
  }
  next();
}

function getAuthenticatedAdmin(req: Request): string | null {
  const sid = parseCookies(req)[SESSION_COOKIE];
  if (!sid) return null;
  const session = sessions.get(sid);
  return session ? session.username : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!getAuthenticatedAdmin(req)) {
    res.status(403).json({ detail: 'Authentication credentials were not provided.' });
    return;
  }
  next();
}

function checkRateLimit(bucket: string, ip: string, limit: number, windowMs: number): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= limit) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return true;
}

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseJsonStringArray(value: unknown): string[] | null {
  if (Array.isArray(value)) {
    return value.every((item) => typeof item === 'string') ? (value as string[]) : null;
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
        return parsed as string[];
      }
    } catch {
      return null;
    }
  }
  return null;
}

function isSafeGalleryUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lowerPath = trimmed.split('?')[0].split('#')[0].toLowerCase();
  const hasAllowedExt = IMAGE_EXTENSIONS.some((ext) => lowerPath.endsWith(ext));
  if (!hasAllowedExt) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function storeUploadedImage(file: Express.Multer.File): { key: string; url: string } {
  const extByMime: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  const ext = extByMime[file.mimetype] || '.bin';
  const key = `${crypto.randomUUID()}${ext}`;
  uploadedFiles.set(key, { buffer: file.buffer, contentType: file.mimetype });
  return { key, url: `/media/${key}` };
}

function makeSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseBool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true' || value === '1';
  return fallback;
}

function parseIdList(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map((item) => Number(item)).filter((num) => Number.isInteger(num) && num > 0);
  }
  if (typeof value === 'string' && value.trim()) {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? [num] : [];
  }
  return [];
}

function serializeProject(project: ProjectRecord) {
  const category = categories.find((c) => c.id === project.category_id) || categories[0];
  const projectSkills = project.skill_ids
    .map((id) => skills.find((s) => s.id === id))
    .filter((item): item is SkillRecord => Boolean(item));
  return {
    id: project.id,
    title_en: project.title_en,
    title_ar: project.title_ar,
    slug: project.slug,
    summary_en: project.summary_en,
    summary_ar: project.summary_ar,
    description_en: project.description_en,
    description_ar: project.description_ar,
    problem_statement_en: project.problem_statement_en,
    problem_statement_ar: project.problem_statement_ar,
    goals_en: project.goals_en,
    goals_ar: project.goals_ar,
    implementation_details_en: project.implementation_details_en,
    implementation_details_ar: project.implementation_details_ar,
    features_en: project.features_en,
    features_ar: project.features_ar,
    results_en: project.results_en,
    results_ar: project.results_ar,
    year: project.year,
    gallery: project.gallery,
    category,
    skills: projectSkills,
    thumbnail: project.thumbnail,
    cover_image: project.cover_image,
    github_url: project.github_url,
    demo_url: project.demo_url,
    status: project.status,
    is_featured: project.is_featured,
    display_order: project.display_order,
    created_at: project.created_at,
    updated_at: project.updated_at,
  };
}

function serializeMedia(asset: MediaAssetRecord, req: Request) {
  const absoluteUrl = asset.url.startsWith('/')
    ? `${req.protocol}://${req.get('host')}${asset.url}`
    : asset.url;
  return {
    id: asset.id,
    name: asset.name,
    url: absoluteUrl,
    content_type: asset.content_type,
    size_bytes: asset.size_bytes,
    folder: asset.folder,
    uploaded_at: asset.uploaded_at,
  };
}

function getRequestIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function sortCategories(list: CategoryRecord[]): CategoryRecord[] {
  return [...list].sort((a, b) => a.display_order - b.display_order || a.name_en.localeCompare(b.name_en));
}

function sortSkills(list: SkillRecord[]): SkillRecord[] {
  return [...list].sort((a, b) => a.display_order - b.display_order || a.name_en.localeCompare(b.name_en));
}

function sortProjects(list: ProjectRecord[]): ProjectRecord[] {
  return [...list].sort(
    (a, b) => a.display_order - b.display_order || b.created_at.localeCompare(a.created_at)
  );
}

function sortEducation(list: EducationRecord[]): EducationRecord[] {
  return [...list].sort((a, b) => a.display_order - b.display_order || b.start_date.localeCompare(a.start_date));
}

function sortCertificates(list: CertificateRecord[]): CertificateRecord[] {
  return [...list].sort((a, b) => {
    const dateCmp = (b.issue_date || '').localeCompare(a.issue_date || '');
    return dateCmp !== 0 ? dateCmp : b.created_at.localeCompare(a.created_at);
  });
}

// ---------------------------------------------------------------------------
// Serve uploaded media files from memory
// ---------------------------------------------------------------------------

app.get('/media/:filename', (req, res) => {
  const file = uploadedFiles.get(req.params.filename);
  if (!file) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.setHeader('Content-Type', file.contentType);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(file.buffer);
});

// ---------------------------------------------------------------------------
// Auth endpoints
// ---------------------------------------------------------------------------

app.get('/api/auth/csrf/', (req, res) => {
  const csrfToken = getOrIssueCsrfToken(req, res);
  res.json({ detail: 'CSRF cookie set.', csrfToken });
});

app.get('/api/auth/session/', (req, res) => {
  const username = getAuthenticatedAdmin(req);
  res.json({
    authenticated: Boolean(username),
    username: username || null,
  });
});

app.post('/api/auth/login/', verifyCsrf, (req, res) => {
  if (!checkRateLimit('login', getRequestIp(req), 5, 15 * 60 * 1000)) {
    res.status(429).json({ detail: 'Too many login attempts. Please wait and try again.' });
    return;
  }

  const configuredPassword = process.env.ADMIN_PASSWORD || '';
  const configuredUsername = process.env.ADMIN_USERNAME || 'admin';
  const configuredEmail = process.env.ADMIN_EMAIL || profile.email;

  if (!configuredPassword) {
    res.status(503).json({
      detail: 'Admin login is disabled until ADMIN_PASSWORD is configured in environment variables.',
    });
    return;
  }

  const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!identifier || !password) {
    res.status(400).json({ detail: 'Enter your username/email and password.' });
    return;
  }

  const userMatch =
    identifier.toLowerCase() === configuredUsername.toLowerCase() ||
    (configuredEmail && identifier.toLowerCase() === configuredEmail.toLowerCase());
  const passMatch = timingSafeEquals(password, configuredPassword);

  if (!userMatch || !passMatch) {
    res.status(401).json({ detail: 'Invalid username/email or password.' });
    return;
  }

  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, { username: configuredUsername, createdAt: Date.now() });
  setCookie(res, SESSION_COOKIE, sid, { httpOnly: true, maxAge: 60 * 60 * 24 });
  res.json({ authenticated: true, username: configuredUsername });
});

app.post('/api/auth/logout/', verifyCsrf, (req, res) => {
  const sid = parseCookies(req)[SESSION_COOKIE];
  if (sid) sessions.delete(sid);
  setCookie(res, SESSION_COOKIE, '', { httpOnly: true, maxAge: 0 });
  res.json({ detail: 'Signed out.' });
});

app.post('/api/auth/password-reset/', verifyCsrf, (req, res) => {
  if (!checkRateLimit('reset', getRequestIp(req), 3, 60 * 60 * 1000)) {
    res.status(429).json({ detail: 'Too many requests. Please try again later.' });
    return;
  }
  res.json({ detail: 'If an eligible account exists, a reset link will be sent.' });
});

app.post('/api/auth/password-reset/confirm/', verifyCsrf, (_req, res) => {
  res.status(400).json({ detail: 'Invalid or expired reset link.' });
});

// ---------------------------------------------------------------------------
// Profile & Site Settings
// ---------------------------------------------------------------------------

app.get('/api/profile/', (_req, res) => {
  res.json(profile);
});

const handleProfileUpdate = (req: Request, res: Response) => {
  const body = req.body || {};
  const strFields: Array<keyof ProfileRecord> = [
    'full_name',
    'full_name_ar',
    'role_en',
    'role_ar',
    'bio_en',
    'bio_ar',
    'about_en',
    'about_ar',
    'about_intro_en',
    'about_intro_ar',
    'academic_background_en',
    'academic_background_ar',
    'interests_en',
    'interests_ar',
    'career_goals_en',
    'career_goals_ar',
    'approach_en',
    'approach_ar',
    'location_en',
    'location_ar',
    'email',
    'github_url',
    'linkedin_url',
    'whatsapp_url',
  ];
  for (const key of strFields) {
    if (typeof body[key] === 'string') {
      (profile[key] as string) = body[key];
    }
  }
  if (req.file) {
    if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
      res.status(400).json({ profile_image: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    const stored = storeUploadedImage(req.file);
    profile.profile_image = stored.url;
  }
  profile.updated_at = nowIso();
  res.json(profile);
};

app.patch('/api/profile/', requireAdmin, verifyCsrf, upload.single('profile_image'), handleProfileUpdate);
app.put('/api/profile/', requireAdmin, verifyCsrf, upload.single('profile_image'), handleProfileUpdate);

app.get('/api/settings/', (_req, res) => {
  res.json(siteSettings);
});

const handleSettingsUpdate = (req: Request, res: Response) => {
  const body = req.body || {};
  if (typeof body.site_title === 'string') {
    const cleaned = body.site_title.trim();
    if (!cleaned) {
      res.status(400).json({ site_title: 'Site title is required.' });
      return;
    }
    siteSettings.site_title = cleaned;
  }
  if (typeof body.site_tagline === 'string') siteSettings.site_tagline = body.site_tagline;
  if (body.default_language === 'en' || body.default_language === 'ar') {
    siteSettings.default_language = body.default_language;
  }
  if (body.default_theme === 'dark' || body.default_theme === 'light') {
    siteSettings.default_theme = body.default_theme;
  }
  if (typeof body.meta_description === 'string') siteSettings.meta_description = body.meta_description;
  if (typeof body.meta_keywords === 'string') siteSettings.meta_keywords = body.meta_keywords;
  if (typeof body.owner_email === 'string') siteSettings.owner_email = body.owner_email;
  siteSettings.updated_at = nowIso();
  res.json(siteSettings);
};

app.patch('/api/settings/', requireAdmin, verifyCsrf, handleSettingsUpdate);
app.put('/api/settings/', requireAdmin, verifyCsrf, handleSettingsUpdate);

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

app.get('/api/categories/', (_req, res) => {
  res.json(sortCategories(categories));
});

app.post('/api/categories/', requireAdmin, verifyCsrf, (req, res) => {
  const nameEn = typeof req.body?.name_en === 'string' ? req.body.name_en.trim() : '';
  if (!nameEn) {
    res.status(400).json({ detail: 'English name is required.' });
    return;
  }
  const slug = (typeof req.body?.slug === 'string' ? req.body.slug.trim() : '') || makeSlug(nameEn);
  if (categories.some((c) => c.slug === slug)) {
    res.status(400).json({ slug: 'Category with this slug already exists.' });
    return;
  }
  const created: CategoryRecord = {
    id: nextCategoryId++,
    name_en: nameEn,
    name_ar: typeof req.body?.name_ar === 'string' ? req.body.name_ar.trim() : '',
    slug,
    display_order: Number(req.body?.display_order) || 0,
  };
  categories.push(created);
  res.status(201).json(created);
});

app.get('/api/categories/:id/', (req, res) => {
  const found = categories.find((c) => c.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(found);
});

const handleCategoryUpdate = (req: Request, res: Response) => {
  const found = categories.find((c) => c.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  if (typeof req.body?.name_en === 'string' && req.body.name_en.trim()) {
    found.name_en = req.body.name_en.trim();
  }
  if (typeof req.body?.name_ar === 'string') found.name_ar = req.body.name_ar.trim();
  if (typeof req.body?.slug === 'string' && req.body.slug.trim()) {
    const nextSlug = req.body.slug.trim();
    if (categories.some((c) => c.id !== found.id && c.slug === nextSlug)) {
      res.status(400).json({ slug: 'Category with this slug already exists.' });
      return;
    }
    found.slug = nextSlug;
  }
  if (req.body?.display_order !== undefined) {
    found.display_order = Number(req.body.display_order) || 0;
  }
  res.json(found);
};

app.patch('/api/categories/:id/', requireAdmin, verifyCsrf, handleCategoryUpdate);
app.put('/api/categories/:id/', requireAdmin, verifyCsrf, handleCategoryUpdate);

app.delete('/api/categories/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const id = Number(req.params.id);
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  if (projects.some((p) => p.category_id === id)) {
    res.status(400).json({ detail: 'This category still has projects. Move or delete them first.' });
    return;
  }
  categories.splice(idx, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

const VALID_SKILL_CATEGORIES = new Set<SkillCategoryCode>([
  'programming',
  'data_analysis',
  'databases',
  'data_visualization',
  'ai_ml',
  'tools',
]);

app.get('/api/skills/', (_req, res) => {
  res.json(sortSkills(skills));
});

app.post('/api/skills/', requireAdmin, verifyCsrf, (req, res) => {
  const nameEn = typeof req.body?.name_en === 'string' ? req.body.name_en.trim() : '';
  if (!nameEn) {
    res.status(400).json({ name_en: 'Skill name is required.' });
    return;
  }
  const cat = VALID_SKILL_CATEGORIES.has(req.body?.category) ? req.body.category : 'tools';
  const created: SkillRecord = {
    id: nextSkillId++,
    name_en: nameEn,
    name_ar: typeof req.body?.name_ar === 'string' ? req.body.name_ar.trim() : '',
    category: cat,
    icon: typeof req.body?.icon === 'string' ? req.body.icon : 'Code2',
    display_order: Number(req.body?.display_order) || 0,
  };
  skills.push(created);
  res.status(201).json(created);
});

app.get('/api/skills/:id/', (req, res) => {
  const found = skills.find((s) => s.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(found);
});

const handleSkillUpdate = (req: Request, res: Response) => {
  const found = skills.find((s) => s.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  if (typeof req.body?.name_en === 'string' && req.body.name_en.trim()) {
    found.name_en = req.body.name_en.trim();
  }
  if (typeof req.body?.name_ar === 'string') found.name_ar = req.body.name_ar.trim();
  if (VALID_SKILL_CATEGORIES.has(req.body?.category)) found.category = req.body.category;
  if (typeof req.body?.icon === 'string') found.icon = req.body.icon;
  if (req.body?.display_order !== undefined) found.display_order = Number(req.body.display_order) || 0;
  res.json(found);
};

app.patch('/api/skills/:id/', requireAdmin, verifyCsrf, handleSkillUpdate);
app.put('/api/skills/:id/', requireAdmin, verifyCsrf, handleSkillUpdate);

app.delete('/api/skills/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const id = Number(req.params.id);
  const idx = skills.findIndex((s) => s.id === id);
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  skills.splice(idx, 1);
  for (const project of projects) {
    project.skill_ids = project.skill_ids.filter((sid) => sid !== id);
  }
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

app.get('/api/projects/', (req, res) => {
  const isAdmin = Boolean(getAuthenticatedAdmin(req));
  const filtered = isAdmin ? projects : projects.filter((p) => p.status === 'published');
  res.json(sortProjects(filtered).map(serializeProject));
});

const projectUpload = upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'cover_image', maxCount: 1 },
]);

app.post('/api/projects/', requireAdmin, verifyCsrf, projectUpload, (req, res) => {
  const body = req.body || {};
  const titleEn = typeof body.title_en === 'string' ? body.title_en.trim() : '';
  if (!titleEn) {
    res.status(400).json({ title_en: 'Title is required.' });
    return;
  }
  const slug = (typeof body.slug === 'string' ? body.slug.trim() : '') || makeSlug(titleEn);
  if (projects.some((p) => p.slug === slug)) {
    res.status(400).json({ slug: 'Project with this slug already exists.' });
    return;
  }
  const categoryId = Number(body.category_id);
  if (!categories.some((c) => c.id === categoryId)) {
    res.status(400).json({ category_id: 'Invalid project category.' });
    return;
  }

  const gallery = body.gallery !== undefined ? parseJsonStringArray(body.gallery) : [];
  if (!gallery || !gallery.every(isSafeGalleryUrl)) {
    res.status(400).json({ gallery: 'Gallery entries must be safe image URLs.' });
    return;
  }

  const files = (req.files || {}) as Record<string, Express.Multer.File[]>;
  let thumbnailUrl: string | null = null;
  let coverUrl: string | null = null;
  if (files.thumbnail?.[0]) {
    if (!ALLOWED_IMAGE_TYPES.has(files.thumbnail[0].mimetype)) {
      res.status(400).json({ thumbnail: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    thumbnailUrl = storeUploadedImage(files.thumbnail[0]).url;
  }
  if (files.cover_image?.[0]) {
    if (!ALLOWED_IMAGE_TYPES.has(files.cover_image[0].mimetype)) {
      res.status(400).json({ cover_image: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    coverUrl = storeUploadedImage(files.cover_image[0]).url;
  }

  const created: ProjectRecord = {
    id: nextProjectId++,
    title_en: titleEn,
    title_ar: typeof body.title_ar === 'string' ? body.title_ar : '',
    slug,
    summary_en: typeof body.summary_en === 'string' ? body.summary_en : '',
    summary_ar: typeof body.summary_ar === 'string' ? body.summary_ar : '',
    description_en: typeof body.description_en === 'string' ? body.description_en : '',
    description_ar: typeof body.description_ar === 'string' ? body.description_ar : '',
    problem_statement_en: typeof body.problem_statement_en === 'string' ? body.problem_statement_en : '',
    problem_statement_ar: typeof body.problem_statement_ar === 'string' ? body.problem_statement_ar : '',
    goals_en: parseJsonStringArray(body.goals_en) || [],
    goals_ar: parseJsonStringArray(body.goals_ar) || [],
    implementation_details_en: typeof body.implementation_details_en === 'string' ? body.implementation_details_en : '',
    implementation_details_ar: typeof body.implementation_details_ar === 'string' ? body.implementation_details_ar : '',
    features_en: parseJsonStringArray(body.features_en) || [],
    features_ar: parseJsonStringArray(body.features_ar) || [],
    results_en: parseJsonStringArray(body.results_en) || [],
    results_ar: parseJsonStringArray(body.results_ar) || [],
    year: typeof body.year === 'string' ? body.year : '',
    gallery,
    category_id: categoryId,
    skill_ids: parseIdList(body.skill_ids),
    thumbnail: thumbnailUrl,
    cover_image: coverUrl,
    github_url: typeof body.github_url === 'string' ? body.github_url : '',
    demo_url: typeof body.demo_url === 'string' ? body.demo_url : '',
    status: body.status === 'published' ? 'published' : 'draft',
    is_featured: parseBool(body.is_featured, false),
    display_order: Number(body.display_order) || 0,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  projects.push(created);
  res.status(201).json(serializeProject(created));
});

app.get('/api/projects/:slug/', (req, res) => {
  const isAdmin = Boolean(getAuthenticatedAdmin(req));
  const found = projects.find(
    (p) => p.slug === req.params.slug && (isAdmin || p.status === 'published')
  );
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(serializeProject(found));
});

const handleProjectUpdate = (req: Request, res: Response) => {
  const found = projects.find((p) => p.slug === req.params.slug);
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  const body = req.body || {};
  const strFields: Array<
    | 'title_en'
    | 'title_ar'
    | 'summary_en'
    | 'summary_ar'
    | 'description_en'
    | 'description_ar'
    | 'problem_statement_en'
    | 'problem_statement_ar'
    | 'implementation_details_en'
    | 'implementation_details_ar'
    | 'year'
    | 'github_url'
    | 'demo_url'
  > = [
    'title_en',
    'title_ar',
    'summary_en',
    'summary_ar',
    'description_en',
    'description_ar',
    'problem_statement_en',
    'problem_statement_ar',
    'implementation_details_en',
    'implementation_details_ar',
    'year',
    'github_url',
    'demo_url',
  ];
  for (const key of strFields) {
    if (typeof body[key] === 'string') found[key] = body[key];
  }
  if (typeof body.slug === 'string' && body.slug.trim()) {
    const nextSlug = body.slug.trim();
    if (projects.some((p) => p.id !== found.id && p.slug === nextSlug)) {
      res.status(400).json({ slug: 'Project with this slug already exists.' });
      return;
    }
    found.slug = nextSlug;
  }
  if (body.category_id !== undefined) {
    const categoryId = Number(body.category_id);
    if (!categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ category_id: 'Invalid project category.' });
      return;
    }
    found.category_id = categoryId;
  }
  if (body.skill_ids !== undefined) {
    found.skill_ids = parseIdList(body.skill_ids);
  }
  if (body.gallery !== undefined) {
    const parsedGallery = parseJsonStringArray(body.gallery);
    if (!parsedGallery || !parsedGallery.every(isSafeGalleryUrl)) {
      res.status(400).json({ gallery: 'Gallery entries must be safe image URLs.' });
      return;
    }
    found.gallery = parsedGallery;
  }
  for (const listKey of ['goals_en', 'goals_ar', 'features_en', 'features_ar', 'results_en', 'results_ar'] as const) {
    if (body[listKey] !== undefined) {
      const parsed = parseJsonStringArray(body[listKey]);
      if (parsed) found[listKey] = parsed;
    }
  }
  if (body.status === 'draft' || body.status === 'published') found.status = body.status;
  if (body.is_featured !== undefined) found.is_featured = parseBool(body.is_featured, found.is_featured);
  if (body.display_order !== undefined) found.display_order = Number(body.display_order) || 0;

  const files = (req.files || {}) as Record<string, Express.Multer.File[]>;
  const removeThumbnail = parseBool(body.remove_thumbnail, false);
  if (files.thumbnail?.[0]) {
    if (!ALLOWED_IMAGE_TYPES.has(files.thumbnail[0].mimetype)) {
      res.status(400).json({ thumbnail: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    found.thumbnail = storeUploadedImage(files.thumbnail[0]).url;
  } else if (removeThumbnail) {
    found.thumbnail = null;
    found.cover_image = null;
  }
  if (files.cover_image?.[0]) {
    if (!ALLOWED_IMAGE_TYPES.has(files.cover_image[0].mimetype)) {
      res.status(400).json({ cover_image: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    found.cover_image = storeUploadedImage(files.cover_image[0]).url;
  }

  found.updated_at = nowIso();
  res.json(serializeProject(found));
};

app.patch('/api/projects/:slug/', requireAdmin, verifyCsrf, projectUpload, handleProjectUpdate);
app.put('/api/projects/:slug/', requireAdmin, verifyCsrf, projectUpload, handleProjectUpdate);

app.delete('/api/projects/:slug/', requireAdmin, verifyCsrf, (req, res) => {
  const idx = projects.findIndex((p) => p.slug === req.params.slug);
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  projects.splice(idx, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Certificates
// ---------------------------------------------------------------------------

app.get('/api/certificates/', (_req, res) => {
  res.json(sortCertificates(certificates));
});

app.post('/api/certificates/', requireAdmin, verifyCsrf, upload.single('image'), (req, res) => {
  const body = req.body || {};
  const titleEn = typeof body.title_en === 'string' ? body.title_en.trim() : '';
  const issuer = typeof body.issuer === 'string' ? body.issuer.trim() : '';
  if (!titleEn || !issuer) {
    res.status(400).json({ detail: 'Certificate title and issuer are required.' });
    return;
  }
  let imageUrl: string | null = null;
  if (req.file) {
    if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
      res.status(400).json({ image: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    imageUrl = storeUploadedImage(req.file).url;
  }
  const created: CertificateRecord = {
    id: nextCertificateId++,
    title_en: titleEn,
    title_ar: typeof body.title_ar === 'string' ? body.title_ar : '',
    issuer,
    description_en: typeof body.description_en === 'string' ? body.description_en : '',
    description_ar: typeof body.description_ar === 'string' ? body.description_ar : '',
    issue_date: typeof body.issue_date === 'string' && body.issue_date.trim() ? body.issue_date.trim() : null,
    credential_id: typeof body.credential_id === 'string' ? body.credential_id : '',
    credential_url: typeof body.credential_url === 'string' ? body.credential_url : '',
    image: imageUrl,
    created_at: nowIso(),
  };
  certificates.push(created);
  res.status(201).json(created);
});

app.get('/api/certificates/:id/', (req, res) => {
  const found = certificates.find((c) => c.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(found);
});

const handleCertificateUpdate = (req: Request, res: Response) => {
  const found = certificates.find((c) => c.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  const body = req.body || {};
  if (typeof body.title_en === 'string' && body.title_en.trim()) found.title_en = body.title_en.trim();
  if (typeof body.title_ar === 'string') found.title_ar = body.title_ar;
  if (typeof body.issuer === 'string' && body.issuer.trim()) found.issuer = body.issuer.trim();
  if (typeof body.description_en === 'string') found.description_en = body.description_en;
  if (typeof body.description_ar === 'string') found.description_ar = body.description_ar;
  if (body.issue_date !== undefined) {
    found.issue_date = typeof body.issue_date === 'string' && body.issue_date.trim() ? body.issue_date.trim() : null;
  }
  if (typeof body.credential_id === 'string') found.credential_id = body.credential_id;
  if (typeof body.credential_url === 'string') found.credential_url = body.credential_url;
  if (req.file) {
    if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
      res.status(400).json({ image: 'Only JPG, PNG, and WebP images are allowed.' });
      return;
    }
    found.image = storeUploadedImage(req.file).url;
  }
  res.json(found);
};

app.patch('/api/certificates/:id/', requireAdmin, verifyCsrf, upload.single('image'), handleCertificateUpdate);
app.put('/api/certificates/:id/', requireAdmin, verifyCsrf, upload.single('image'), handleCertificateUpdate);

app.delete('/api/certificates/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const idx = certificates.findIndex((c) => c.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  certificates.splice(idx, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Education
// ---------------------------------------------------------------------------

app.get('/api/education/', (_req, res) => {
  res.json(sortEducation(education));
});

app.post('/api/education/', requireAdmin, verifyCsrf, (req, res) => {
  const body = req.body || {};
  const institution = typeof body.institution === 'string' ? body.institution.trim() : '';
  const degreeEn = typeof body.degree_en === 'string' ? body.degree_en.trim() : '';
  if (!institution || !degreeEn) {
    res.status(400).json({ detail: 'Institution and degree are required.' });
    return;
  }
  const created: EducationRecord = {
    id: nextEducationId++,
    institution,
    institution_ar: typeof body.institution_ar === 'string' ? body.institution_ar : '',
    degree_en: degreeEn,
    degree_ar: typeof body.degree_ar === 'string' ? body.degree_ar : '',
    description_en: typeof body.description_en === 'string' ? body.description_en : '',
    description_ar: typeof body.description_ar === 'string' ? body.description_ar : '',
    major_en: typeof body.major_en === 'string' ? body.major_en : '',
    major_ar: typeof body.major_ar === 'string' ? body.major_ar : '',
    location_en: typeof body.location_en === 'string' ? body.location_en : '',
    location_ar: typeof body.location_ar === 'string' ? body.location_ar : '',
    coursework_en: parseJsonStringArray(body.coursework_en) || [],
    coursework_ar: parseJsonStringArray(body.coursework_ar) || [],
    start_date: typeof body.start_date === 'string' && body.start_date.trim() ? body.start_date.trim() : `${new Date().getFullYear()}-01-01`,
    end_date: typeof body.end_date === 'string' && body.end_date.trim() ? body.end_date.trim() : null,
    is_current: parseBool(body.is_current, false),
    display_order: Number(body.display_order) || 0,
  };
  education.push(created);
  res.status(201).json(created);
});

app.get('/api/education/:id/', (req, res) => {
  const found = education.find((e) => e.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(found);
});

const handleEducationUpdate = (req: Request, res: Response) => {
  const found = education.find((e) => e.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  const body = req.body || {};
  const strFields: Array<
    'institution' | 'institution_ar' | 'degree_en' | 'degree_ar' | 'description_en' | 'description_ar' | 'major_en' | 'major_ar' | 'location_en' | 'location_ar'
  > = [
    'institution',
    'institution_ar',
    'degree_en',
    'degree_ar',
    'description_en',
    'description_ar',
    'major_en',
    'major_ar',
    'location_en',
    'location_ar',
  ];
  for (const key of strFields) {
    if (typeof body[key] === 'string') found[key] = body[key];
  }
  if (body.coursework_en !== undefined) {
    const parsed = parseJsonStringArray(body.coursework_en);
    if (parsed) found.coursework_en = parsed;
  }
  if (body.coursework_ar !== undefined) {
    const parsed = parseJsonStringArray(body.coursework_ar);
    if (parsed) found.coursework_ar = parsed;
  }
  if (typeof body.start_date === 'string' && body.start_date.trim()) found.start_date = body.start_date.trim();
  if (body.end_date !== undefined) {
    found.end_date = typeof body.end_date === 'string' && body.end_date.trim() ? body.end_date.trim() : null;
  }
  if (body.is_current !== undefined) found.is_current = parseBool(body.is_current, found.is_current);
  if (body.display_order !== undefined) found.display_order = Number(body.display_order) || 0;
  res.json(found);
};

app.patch('/api/education/:id/', requireAdmin, verifyCsrf, handleEducationUpdate);
app.put('/api/education/:id/', requireAdmin, verifyCsrf, handleEducationUpdate);

app.delete('/api/education/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const idx = education.findIndex((e) => e.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  education.splice(idx, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Media Library (Admin only)
// ---------------------------------------------------------------------------

app.get('/api/media/', requireAdmin, (req, res) => {
  const sorted = [...mediaAssets].sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  res.json(sorted.map((item) => serializeMedia(item, req)));
});

app.post('/api/media/', requireAdmin, verifyCsrf, upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ file: 'No image file was submitted.' });
    return;
  }
  if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
    res.status(400).json({ file: 'Only JPG, PNG, and WebP images are allowed.' });
    return;
  }
  const stored = storeUploadedImage(req.file);
  const folder =
    req.body?.folder === 'portraits' || req.body?.folder === 'certificates'
      ? req.body.folder
      : 'projects';
  const asset: MediaAssetRecord = {
    id: nextMediaId++,
    name: (typeof req.body?.name === 'string' && req.body.name.trim()) || req.file.originalname,
    url: stored.url,
    content_type: req.file.mimetype as 'image/jpeg' | 'image/png' | 'image/webp',
    size_bytes: req.file.size,
    folder,
    uploaded_at: nowIso(),
    storageKey: stored.key,
  };
  mediaAssets.unshift(asset);
  res.status(201).json(serializeMedia(asset, req));
});

app.get('/api/media/:id/', requireAdmin, (req, res) => {
  const found = mediaAssets.find((item) => item.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(serializeMedia(found, req));
});

app.delete('/api/media/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const idx = mediaAssets.findIndex((item) => item.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  const target = mediaAssets[idx];
  const absoluteUrl = `${req.protocol}://${req.get('host')}${target.url}`;
  const inUse = projects.some(
    (project) => project.gallery.includes(target.url) || project.gallery.includes(absoluteUrl)
  );
  if (inUse) {
    res.status(400).json({
      file: 'This image is used in a project gallery. Remove it from the project first.',
    });
    return;
  }
  if (target.storageKey) uploadedFiles.delete(target.storageKey);
  mediaAssets.splice(idx, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Contact Messages
// ---------------------------------------------------------------------------

app.post('/api/contact/', (req, res) => {
  if (!checkRateLimit('contact', getRequestIp(req), 5, 60 * 60 * 1000)) {
    res.status(429).json({ detail: 'Rate limit exceeded. Please try again later.' });
    return;
  }
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ detail: 'A valid name and email address are required.' });
    return;
  }
  if (message.length < 10 || message.length > 5000) {
    res.status(400).json({ message: 'Message must be between 10 and 5000 characters.' });
    return;
  }

  const created: ContactMessageRecord = {
    id: nextMessageId++,
    name,
    email,
    subject: subject || 'Portfolio inquiry',
    message,
    is_read: false,
    created_at: nowIso(),
  };
  contactMessages.unshift(created);
  res.status(201).json({
    name: created.name,
    email: created.email,
    subject: created.subject,
    message: created.message,
  });
});

app.get('/api/admin/messages/', requireAdmin, (_req, res) => {
  res.json(contactMessages);
});

app.get('/api/admin/messages/:id/', requireAdmin, (req, res) => {
  const found = contactMessages.find((m) => m.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  res.json(found);
});

app.patch('/api/admin/messages/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const found = contactMessages.find((m) => m.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  if (typeof req.body?.is_read === 'boolean') found.is_read = req.body.is_read;
  res.json(found);
});

app.delete('/api/admin/messages/:id/', requireAdmin, verifyCsrf, (req, res) => {
  const idx = contactMessages.findIndex((m) => m.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }
  contactMessages.splice(idx, 1);
  res.status(204).send();
});

// Unknown API routes return JSON 404
app.all('/api/*', (_req, res) => {
  res.status(404).json({ detail: 'Not found.' });
});

// Multer & unexpected errors
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === 'object' && 'code' in err && err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ detail: 'Image size must not exceed 5 MB.' });
    return;
  }
  console.error('[server error]', err);
  res.status(500).json({ detail: 'Internal server error.' });
});

// ---------------------------------------------------------------------------
// Frontend serving (Vite dev middleware or static dist/)
// ---------------------------------------------------------------------------

async function startServer(): Promise<void> {
  const distDir = path.resolve(__dirname, 'dist');
  const useStaticProd = IS_PROD && fs.existsSync(path.join(distDir, 'index.html'));

  if (!useStaticProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
