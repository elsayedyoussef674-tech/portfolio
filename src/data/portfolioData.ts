import { LangMode, PORTRAIT_SRC, ROBOT_PORTRAIT_SRC, ThemeMode } from './siteContent';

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

export const INITIAL_PROFILE: ProfileData = {
  fullName: { en: 'Youssef Elsayed', ar: 'يوسف السيد' },
  title: {
    en: 'Data Science & AI Student',
    ar: 'طالب علم البيانات والذكاء الاصطناعي',
  },
  heroDescription: {
    en: 'Turning data into insights, and ideas into intelligent solutions.',
    ar: 'أحوّل البيانات إلى رؤى واضحة، والأفكار إلى حلول ذكية.',
  },
  profileImage: PORTRAIT_SRC,
  aboutHeadline: {
    en: "I'm Youssef Elsayed, a Data Science & AI student building practical, human-centered digital systems.",
    ar: 'أنا يوسف السيد، طالب في علم البيانات والذكاء الاصطناعي أبني أنظمة وتجارب رقمية عملية.',
  },
  aboutIntro: {
    en: 'I am a Computer Science student specializing in Data Science and Artificial Intelligence at Alexandria National University, Egypt. I enjoy bridging analytical rigor with thoughtful product interfaces so data stories remain clear and actionable.',
    ar: 'أنا طالب علوم حاسوب متخصص في علم البيانات والذكاء الاصطناعي بجامعة الإسكندرية الأهلية في مصر. أستمتع بالجمع بين الدقة التحليلية وتصميم الواجهات المدروس حتى تكون نتائج البيانات واضحة وقابلة للتنفيذ.',
  },
  academicBackground: {
    en: 'My academic path centers on programming foundations, statistical thinking, relational databases, data wrangling, and core machine learning concepts — reinforced through hands-on analysis and small applied prototypes.',
    ar: 'يرتكز مساري الأكاديمي على أساسيات البرمجة، والتفكير الإحصائي، وقواعد البيانات العلائقية، وتنظيف البيانات، ومفاهيم تعلّم الآلة الأساسية — مع التطبيق العملي عبر التحليل والنماذج الأولية.',
  },
  interests: {
    en: 'Exploratory data analysis, business intelligence dashboards, applied machine learning, natural language processing for Arabic content, and crafting minimal interactive web experiences.',
    ar: 'تحليل البيانات الاستكشافي، ولوحات ذكاء الأعمال، وتطبيقات تعلّم الآلة، ومعالجة اللغة العربية طبيعياً، وبناء تجارب ويب تفاعلية حديثة وبسيطة.',
  },
  careerGoals: {
    en: 'Building a focused career in Data Science & AI through meaningful internships, collaborative engineering teams, and freelance data or web projects that solve concrete real-world problems.',
    ar: 'بناء مسيرة مهنية مركزة في علم البيانات والذكاء الاصطناعي من خلال فرص تدريب جادة، والعمل ضمن فرق هندسية متعاونة، ومشاريع حرة تحل مشكلات واقعية ملموسة.',
  },
  approach: {
    en: 'Start by framing the real question, validate the data quality before modeling, keep architectures maintainable, and communicate findings visually so anyone — technical or non-technical — can make better decisions.',
    ar: 'أبدأ بصياغة السؤال الحقيقي، وأتحقق من جودة البيانات قبل النمذجة، وأحافظ على بساطة الحلول وقابليتها للصيانة، وأعرض النتائج بصرياً بوضوح ليسهل اتخاذ القرار.',
  },
  email: 'elsayedyoussef674@gmail.com',
  location: { en: 'Alexandria, Egypt', ar: 'الإسكندرية، مصر' },
  githubUrl: 'https://github.com/elsayedyoussef674-tech',
  linkedinUrl: '',
  whatsappUrl: '',
};

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-churn',
    slug: 'customer-churn-analytics',
    title: {
      en: 'Customer Retention & Churn Analytics',
      ar: 'تحليل الاحتفاظ بالعملاء ومعدل التسرب',
    },
    shortDescription: {
      en: 'Sample project exploring subscription retention cohorts, SQL segmentation, and predictive churn indicators.',
      ar: 'مشروع نموذجي لاستكشاف شرائح احتفاظ العملاء، والتقسيم باستخدام SQL، ومؤشرات التنبؤ بتسرب المشتركين.',
    },
    fullDescription: {
      en: 'This sample showcase demonstrates an end-to-end exploratory and reporting pipeline designed to understand why customers disengage from a subscription product. Raw transaction logs are cleaned in Python, aggregated into cohort tables using SQL, and visualized with retention curves and segment breakdowns.',
      ar: 'يستعرض هذا المشروع النموذجي خط عمل متكامل لتحليل البيانات وإعداد التقارير لفهم أسباب تراجع تفاعل المشتركين. تتم معالجة السجلات باستخدام بايثون، وتجميعها في جداول شرائح عبر SQL، ثم عرضها برسوم بيانية واضحة.',
    },
    problemStatement: {
      en: 'Subscription teams often notice revenue decline months after disengagement begins. Without cohort visibility and behavioral signals, retention campaigns target the wrong customers.',
      ar: 'تلاحظ فرق الاشتراكات تراجع الإيرادات بعد بدء انسحاب العملاء بفترة، ومن دون رؤية واضحة للشرائح وسلوك الاستخدام تفشل حملات الاحتفاظ في استهداف الفئات الصحيحة.',
    },
    goals: {
      en: [
        'Clean and unify multi-table billing and activity logs.',
        'Measure monthly cohort retention across contract plans.',
        'Surface high-priority churn indicators for non-technical stakeholders.',
      ],
      ar: [
        'تنظيف وتوحيد جداول الفوترة وسجلات النشاط.',
        'قياس نسبة الاحتفاظ الشهري لكل شريحة وباقة اشتراك.',
        'إبراز أهم مؤشرات احتمالية التسرب بأسلوب واضح لمتخذي القرار.',
      ],
    },
    implementationDetails: {
      en: 'Structured using modular Jupyter notebooks with Pandas for missing-value handling and feature engineering, SQL views for cohort calculation, and clean Seaborn/Matplotlib visual summaries designed to transition into Power BI.',
      ar: 'تم التنظيم عبر دفاتر Jupyter باستخدام Pandas لمعالجة القيم المفقودة وبناء الخصائص، ومشاهد SQL لحساب الشرائح، ورسوم Seaborn وMatplotlib مهيأة للتحويل إلى لوحة Power BI.',
    },
    features: {
      en: [
        'Interactive cohort retention curve layout',
        'Contract length and tenure segmentation',
        'Automated data quality validation summary',
        'Exportable SQL reporting queries',
      ],
      ar: [
        'عرض واضح لمنحنيات الاحتفاظ عبر الشرائح',
        'تقسيم حسب نوع العقد ومدة الاشتراك',
        'ملخص آلي للتحقق من جودة البيانات',
        'استعلامات SQL قابلة لإعادة الاستخدام',
      ],
    },
    results: {
      en: [
        'Sample placeholder outcome — ready to replace with verified metrics from the final repository.',
        'Demonstrates clear communication of analytical findings through storytelling visuals.',
      ],
      ar: [
        'نتيجة نموذجية مؤقتة — جاهزة للاستبدال بالنتائج الفعلية من المشروع الحقيقي.',
        'تُبرز أسلوب عرض الرؤى التحليلية بلغة بصرية واضحة ومنظمة.',
      ],
    },
    category: 'Data Analysis',
    technologies: ['Python', 'SQL', 'Pandas', 'Seaborn', 'MySQL'],
    image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    gallery: [
      '/src/assets/images/project_churn_analytics_1798471096189.jpg',
      '/src/assets/images/project_sales_bi_1798471096817.jpg',
    ],
    githubUrl: 'https://github.com/elsayedyoussef674-tech',
    liveDemoUrl: '',
    featured: true,
    status: 'published',
    year: '2026',
    isSample: true,
  },
  {
    id: 'proj-traffic',
    slug: 'coastal-traffic-flow-predictor',
    title: {
      en: 'Urban Traffic Flow Forecasting',
      ar: 'التنبؤ بحركة المرور الحضرية',
    },
    shortDescription: {
      en: 'Sample AI & ML concept predicting peak congestion patterns along coastal intersections using time-series modeling.',
      ar: 'مشروع نموذجي للذكاء الاصطناعي للتنبؤ بأوقات الذروة والازدحام في التقاطعات الساحلية باستخدام السلاسل الزمنية.',
    },
    fullDescription: {
      en: 'A conceptual machine learning showcase illustrating how temporal sensor data, weather features, and weekday patterns can be modeled to forecast congestion windows before they peak along major coastal corridors.',
      ar: 'عرض نموذجي يوضح كيف يمكن نمذجة بيانات الحركة الزمنية وعوامل الطقس وأيام الأسبوع للتنبؤ بالازدحام قبل حدوثه على المحاور الساحلية الرئيسية.',
    },
    problemStatement: {
      en: 'Reactive traffic monitoring shows congestion only after queues form. Short-horizon forecasts allow smarter signal timing and commuter routing.',
      ar: 'تُظهر أنظمة المراقبة التقليدية الازدحام بعد تشكّله بالفعل، بينما تساعد التنبؤات القصيرة المدى على تحسين توقيت الإشارات وتنظيم الحركة.',
    },
    goals: {
      en: [
        'Structure hourly flow data into clean supervised learning windows.',
        'Compare baseline statistical forecasts against gradient-boosted models.',
        'Visualize corridor trajectories cleanly on dark editorial maps.',
      ],
      ar: [
        'تنظيم بيانات التدفق بالساعة في نوافذ تعلم خاضع للإشراف.',
        'مقارنة النماذج الإحصائية المرجعية بنماذج تعلّم الآلة.',
        'عرض مسارات الحركة بوضوح بصري داخل خرائط ليلية هادئة.',
      ],
    },
    implementationDetails: {
      en: 'Built around Python time-series preprocessing pipelines with NumPy and Pandas, cyclical hour/day encoding, lag-feature generation, and clean Matplotlib error residual plots.',
      ar: 'يعتمد على بايثون وNumPy وPandas لمعالجة السلاسل الزمنية، وترميز الساعات والأيام بشكل دوري، وبناء خصائص التأخير الزمني، مع رسوم تحليل الأخطاء عبر Matplotlib.',
    },
    features: {
      en: [
        'Peak-hour congestion horizon preview',
        'Cyclical temporal feature pipeline',
        'Residual & baseline comparison visuals',
        'Lightweight modular evaluation script',
      ],
      ar: [
        'توقّع أفق الازدحام خلال ساعات الذروة',
        'معالجة خصائص زمنية دورية منظمة',
        'مقارنات بصرية مع النماذج المرجعية',
        'وحدات تقييم قابلة لإعادة الاستخدام',
      ],
    },
    results: {
      en: [
        'Sample placeholder case study — metrics will be added once verified datasets are finalized.',
      ],
      ar: ['دراسة حالة نموذجية — ستُضاف المؤشرات الرقمية بعد استكمال البيانات الفعلية.'],
    },
    category: 'Machine Learning',
    technologies: ['Python', 'NumPy', 'Pandas', 'Matplotlib'],
    image: '/src/assets/images/project_traffic_ai_1798471096931.jpg',
    gallery: [
      '/src/assets/images/project_traffic_ai_1798471096931.jpg',
      '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    ],
    githubUrl: 'https://github.com/elsayedyoussef674-tech',
    liveDemoUrl: '',
    featured: true,
    status: 'published',
    year: '2026',
    isSample: true,
  },
  {
    id: 'proj-sales-bi',
    slug: 'retail-sales-intelligence',
    title: {
      en: 'Retail Sales Intelligence Dashboard',
      ar: 'لوحة ذكاء مبيعات التجزئة',
    },
    shortDescription: {
      en: 'Sample Power BI & SQL executive reporting interface tracking regional revenue, seasonality, and product mix.',
      ar: 'لوحة تقارير نموذجية باستخدام Power BI وSQL لمتابعة المبيعات الإقليمية والموسمية وتنوع المنتجات.',
    },
    fullDescription: {
      en: 'Designed as a clean editorial BI showcase, this sample project connects structured MySQL star-schema sales tables to a minimal executive dashboard focused on clarity, fast filtering, and revenue drill-downs.',
      ar: 'صُمم هذا المشروع النموذجي لربط جداول مبيعات منظمة في MySQL بلوحة تقارير تنفيذية بسيطة تركز على الوضوح وسرعة التصفية وتحليل الأداء.',
    },
    problemStatement: {
      en: 'Raw spreadsheets spread across departments slow down weekly sales reviews and obscure regional performance trends.',
      ar: 'تُبطئ ملفات الجداول الموزعة بين الأقسام اجتماعات المتابعة الأسبوعية وتخفي اتجاهات الأداء الإقليمية.',
    },
    goals: {
      en: [
        'Model relational orders, products, and branches in a clean star schema.',
        'Replace dense spreadsheet walls with focused executive views.',
        'Enable slice-and-dice comparisons across time and category.',
      ],
      ar: [
        'نمذجة جداول الطلبات والمنتجات والفروع بنموذج نجمي واضح.',
        'استبدال الجداول المكدسة بعروض تنفيذية مركزة وواضحة.',
        'إتاحة المقارنات السريعة حسب الزمن والفئة.',
      ],
    },
    implementationDetails: {
      en: 'SQL transformation layer in MySQL feeds Power BI DAX measures for period-over-period variance, margin analysis, and top-performing category breakdown.',
      ar: 'تغذي طبقة التحويل في MySQL مؤشرات Power BI لحساب التغير بين الفترات وتحليل الهوامش وأعلى الفئات أداءً.',
    },
    features: {
      en: [
        'Star-schema relational database design',
        'Clean dark-mode executive visual hierarchy',
        'Regional and category cross-filtering',
        'Seasonality trend comparisons',
      ],
      ar: [
        'تصميم قاعدة بيانات علائقية بنموذج نجمي',
        'هوية بصرية تنفيذية هادئة ومقروءة',
        'تصفية متقاطعة حسب المنطقة والفئة',
        'مقارنة الاتجاهات الموسمية عبر الزمن',
      ],
    },
    results: {
      en: [
        'Sample placeholder dashboard showcase — editable directly from the Admin Projects panel.',
      ],
      ar: ['نموذج عرض توضيحي — قابل للتعديل مباشرة من لوحة التحكم.'],
    },
    category: 'Data Visualization',
    technologies: ['Power BI', 'SQL', 'MySQL', 'Pandas'],
    image: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    gallery: [
      '/src/assets/images/project_sales_bi_1798471096817.jpg',
      '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    ],
    githubUrl: 'https://github.com/elsayedyoussef674-tech',
    liveDemoUrl: '',
    featured: true,
    status: 'published',
    year: '2026',
    isSample: true,
  },
  {
    id: 'proj-arabic-nlp',
    slug: 'arabic-sentiment-explorer',
    title: {
      en: 'Arabic Feedback Sentiment Explorer',
      ar: 'مستكشف مشاعر الآراء العربية',
    },
    shortDescription: {
      en: 'Sample NLP draft exploring text normalization, dialect handling, and sentiment polarity classification for Arabic reviews.',
      ar: 'مسودة مشروع نموذجي لمعالجة اللغة الطبيعية تستكشف تطبيع النصوص العربية وتصنيف مشاعر المراجعات.',
    },
    fullDescription: {
      en: 'An exploratory natural language processing concept focused on handling Arabic diacritics, normalization challenges, and colloquial review phrasing to surface positive, neutral, and negative feedback themes.',
      ar: 'مشروع استكشافي في معالجة اللغة الطبيعية يركز على التشكيل وتطبيع النصوص واللهجات العامية لتصنيف المراجعات إلى إيجابية ومحايدة وسلبية.',
    },
    problemStatement: {
      en: 'Standard English-centric text pipelines struggle with Arabic morphology, spelling variants, and mixed dialect expressions.',
      ar: 'تواجه أدوات تحليل النص الموجهة للإنجليزية صعوبات مع تصريف اللغة العربية وتباين الإملاء والتعبيرات العامية.',
    },
    goals: {
      en: [
        'Build a lightweight Arabic text cleaning and normalization step.',
        'Evaluate polarity classification baselines cleanly.',
        'Present readable topic insights in an RTL-first interface.',
      ],
      ar: [
        'بناء خطوة خفيفة لتنظيف وتطبيع النصوص العربية.',
        'تقييم النماذج الأساسية لتصنيف المشاعر.',
        'عرض النتائج في واجهة عربية أصلية من اليمين إلى اليسار.',
      ],
    },
    implementationDetails: {
      en: 'Draft architecture pairing Python preprocessing utilities, regex normalization rules, Pandas labeling workflows, and Git versioned experiment logs.',
      ar: 'تصور أولي يجمع بين معالجة النصوص في بايثون، وقواعد التطبيع، وتنظيم البيانات عبر Pandas، وتوثيق التجارب باستخدام Git.',
    },
    features: {
      en: [
        'Arabic text normalization rules',
        'Polarity breakdown visualization',
        'Structured labeling checklist',
        'Git-versioned experiment notes',
      ],
      ar: [
        'قواعد تنظيف وتطبيع للنص العربي',
        'تصور بصري لتوزيع الآراء',
        'قائمة منظمة لتصنيف البيانات',
        'توثيق التجارب عبر Git',
      ],
    },
    results: {
      en: ['Draft concept — marked as Draft in the Admin Dashboard until implementation completes.'],
      ar: ['مسودة قيد التطوير — محفوظة كمسودة في لوحة التحكم حتى اكتمال التنفيذ.'],
    },
    category: 'NLP & AI',
    technologies: ['Python', 'Pandas', 'NumPy', 'Git', 'GitHub'],
    image: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    gallery: ['/src/assets/images/project_arabic_nlp_1798471096736.jpg'],
    githubUrl: 'https://github.com/elsayedyoussef674-tech',
    liveDemoUrl: '',
    featured: false,
    status: 'draft',
    year: '2026',
    isSample: true,
  },
];

export const INITIAL_SKILLS: SkillItem[] = [
  { id: 'sk-1', name: 'Python', category: 'Programming Languages', icon: 'Code2', order: 1 },
  { id: 'sk-2', name: 'SQL', category: 'Programming Languages', icon: 'Terminal', order: 2 },
  { id: 'sk-3', name: 'Pandas', category: 'Data Analysis', icon: 'Table2', order: 1 },
  { id: 'sk-4', name: 'NumPy', category: 'Data Analysis', icon: 'Sigma', order: 2 },
  { id: 'sk-5', name: 'MySQL', category: 'Databases', icon: 'Database', order: 1 },
  { id: 'sk-6', name: 'Matplotlib', category: 'Data Visualization', icon: 'LineChart', order: 1 },
  { id: 'sk-7', name: 'Seaborn', category: 'Data Visualization', icon: 'BarChart3', order: 2 },
  { id: 'sk-8', name: 'Power BI', category: 'Data Visualization', icon: 'PieChart', order: 3 },
  { id: 'sk-9', name: 'Machine Learning Foundations', category: 'AI & Machine Learning', icon: 'BrainCircuit', order: 1 },
  { id: 'sk-10', name: 'Exploratory Modeling', category: 'AI & Machine Learning', icon: 'Sparkles', order: 2 },
  { id: 'sk-11', name: 'Git', category: 'Tools & Technologies', icon: 'GitBranch', order: 1 },
  { id: 'sk-12', name: 'GitHub', category: 'Tools & Technologies', icon: 'Github', order: 2 },
];

export const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: 'edu-anu',
    institution: {
      en: 'Alexandria National University',
      ar: 'جامعة الإسكندرية الأهلية',
    },
    degree: {
      en: "Bachelor's Degree in Computer Science",
      ar: 'بكالوريوس علوم الحاسوب',
    },
    major: {
      en: 'Data Science & Artificial Intelligence',
      ar: 'علم البيانات والذكاء الاصطناعي',
    },
    startDate: 'Present',
    endDate: 'Ongoing',
    location: {
      en: 'Alexandria, Egypt',
      ar: 'الإسكندرية، مصر',
    },
    description: {
      en: 'Focused undergraduate program combining core computer science principles with statistical reasoning, database design, data analysis, and modern artificial intelligence.',
      ar: 'برنامج جامعي يجمع بين أساسيات علوم الحاسوب والتفكير الإحصائي وتصميم قواعد البيانات وتحليل البيانات ومفاهيم الذكاء الاصطناعي الحديثة.',
    },
    coursework: {
      en: [
        'Data Structures & Algorithms',
        'Database Management Systems',
        'Probability & Statistics',
        'Data Analysis & Visualization',
        'Machine Learning Fundamentals',
        'Object-Oriented Programming',
      ],
      ar: [
        'هياكل البيانات والخوارزميات',
        'نظم إدارة قواعد البيانات',
        'الاحتمالات والإحصاء',
        'تحليل وتصوّر البيانات',
        'أساسيات تعلّم الآلة',
        'البرمجة كائنية التوجه',
      ],
    },
    order: 1,
  },
];

export const INITIAL_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-1',
    name: {
      en: 'Data Analysis with Python (Sample Entry)',
      ar: 'تحليل البيانات باستخدام بايثون (سجل نموذجي)',
    },
    organization: 'Placeholder Organization',
    description: { en: '', ar: '' },
    issueDate: '2026',
    credentialId: 'SAMPLE-001',
    verificationUrl: '',
    image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    isSample: true,
  },
  {
    id: 'cert-2',
    name: {
      en: 'SQL & Relational Databases (Sample Entry)',
      ar: 'SQL وقواعد البيانات العلائقية (سجل نموذجي)',
    },
    organization: 'Placeholder Organization',
    description: { en: '', ar: '' },
    issueDate: '2026',
    credentialId: 'SAMPLE-002',
    verificationUrl: '',
    image: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    isSample: true,
  },
  {
    id: 'cert-3',
    name: {
      en: 'Introduction to Machine Learning (Sample Entry)',
      ar: 'مقدمة في تعلّم الآلة (سجل نموذجي)',
    },
    organization: 'Placeholder Organization',
    description: { en: '', ar: '' },
    issueDate: '2026',
    credentialId: 'SAMPLE-003',
    verificationUrl: '',
    image: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    isSample: true,
  },
];

export const INITIAL_MEDIA: MediaAsset[] = [
  {
    id: 'med-1',
    name: 'youssef-hero-portrait.png',
    url: PORTRAIT_SRC,
    type: 'image/png',
    sizeBytes: 1840200,
    uploadedAt: '2026-12-28',
    folder: 'portraits',
  },
  {
    id: 'med-2',
    name: 'youssef-robot-reveal.png',
    url: ROBOT_PORTRAIT_SRC,
    type: 'image/png',
    sizeBytes: 2145900,
    uploadedAt: '2026-12-28',
    folder: 'portraits',
  },
  {
    id: 'med-3',
    name: 'project-churn-analytics.jpg',
    url: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
    type: 'image/jpeg',
    sizeBytes: 642000,
    uploadedAt: '2026-12-28',
    folder: 'projects',
  },
  {
    id: 'med-4',
    name: 'project-traffic-ai.jpg',
    url: '/src/assets/images/project_traffic_ai_1798471096931.jpg',
    type: 'image/jpeg',
    sizeBytes: 798400,
    uploadedAt: '2026-12-28',
    folder: 'projects',
  },
  {
    id: 'med-5',
    name: 'project-sales-bi.jpg',
    url: '/src/assets/images/project_sales_bi_1798471096817.jpg',
    type: 'image/jpeg',
    sizeBytes: 583100,
    uploadedAt: '2026-12-28',
    folder: 'projects',
  },
  {
    id: 'med-6',
    name: 'project-arabic-nlp.jpg',
    url: '/src/assets/images/project_arabic_nlp_1798471096736.jpg',
    type: 'image/jpeg',
    sizeBytes: 615300,
    uploadedAt: '2026-12-28',
    folder: 'projects',
  },
];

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
