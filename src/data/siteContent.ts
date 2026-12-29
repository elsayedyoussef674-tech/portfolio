export type ThemeMode = 'dark' | 'light';
export type LangMode = 'en' | 'ar';

export const PORTRAIT_SRC = '/assets/aistudio/image_fa7b524f.png';
export const ROBOT_PORTRAIT_SRC = '/assets/aistudio/image_a68e7a83.png';
export const CONTACT_EMAIL = 'elsayedyoussef674@gmail.com';

export interface SiteCopy {
  brand: string;
  nav: {
    home: string;
    about: string;
    projects: string;
    skills: string;
    certificates: string;
    contact: string;
  };
  hero: {
    greeting: string;
    firstName: string;
    lastName: string;
    role: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scrollDown: string;
    lensHint: string;
    portraitAlt: string;
  };
  portal: {
    eyebrow: string;
    marqueeTop: string;
    marqueeBottom: string;
    centerTag: string;
    caption: string;
  };
  manifesto: {
    eyebrow: string;
    line1: string;
    line1Accent: string;
    line2: string;
    line2Accent: string;
    body: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  about: {
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    headlineSuffix: string;
    body1: string;
    body2: string;
    focusItems: {
      index: string;
      id: string;
      title: string;
      detail: string;
    }[];
  };
  contact: {
    eyebrow: string;
    heading: string;
    subheading: string;
    emailCta: string;
    copyright: string;
  };
}

export const SITE_COPY: Record<LangMode, SiteCopy> = {
  en: {
    brand: 'Youssef Elsayed',
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      skills: 'Skills',
      certificates: 'Certificates',
      contact: 'Contact',
    },
    hero: {
      greeting: "Hello, I'm",
      firstName: 'Youssef',
      lastName: 'Elsayed',
      role: 'Data Science & AI Student',
      description: 'Turning data into insights, and ideas into intelligent solutions.',
      ctaPrimary: 'Explore My Work',
      ctaSecondary: 'Learn More',
      scrollDown: 'Scroll Down',
      lensHint: 'Move cursor over portrait',
      portraitAlt: 'Portrait of Youssef Elsayed in a dark teal suit and cream waistcoat',
    },
    portal: {
      eyebrow: 'Alexandria National University · Egypt',
      marqueeTop: 'DATA SCIENCE  ·  ARTIFICIAL INTELLIGENCE  ·  DIGITAL CRAFT  ·  ',
      marqueeBottom: 'ALEXANDRIA  ·  MACHINE LEARNING  ·  COMPUTER SCIENCE  ·  ',
      centerTag: 'Youssef Elsayed',
      caption: 'Scroll to reveal the transition from visual storytelling into focus areas.',
    },
    manifesto: {
      eyebrow: 'Purpose & Direction',
      line1: 'CONNECT THE',
      line1Accent: 'DATA',
      line2: 'BUILD BEYOND',
      line2Accent: 'THE OBVIOUS.',
      body: 'As a Computer Science student specializing in Data Science & Artificial Intelligence, I pair analytical thinking with clean digital craft to solve real-world problems.',
      ctaPrimary: 'Get in Touch',
      ctaSecondary: 'Read About Me',
    },
    about: {
      eyebrow: 'About Me',
      headlinePrefix: "I'm Youssef Elsayed, a",
      headlineAccent: 'Data Science & AI',
      headlineSuffix: 'student building practical, human-centered digital systems.',
      body1:
        'Studying Computer Science at Alexandria National University in Egypt, I focus on turning complex datasets and emerging AI capabilities into clear, dependable tools.',
      body2:
        'I am open to internships, collaborative projects, and freelance opportunities where strong engineering and thoughtful design meet.',
      focusItems: [
        {
          index: '01',
          id: 'projects',
          title: 'Projects',
          detail: 'Upcoming editorial case studies showcasing AI, data analysis, and web interfaces.',
        },
        {
          index: '02',
          id: 'skills',
          title: 'Skills',
          detail: 'Python, Data Science workflows, Machine Learning fundamentals, and modern front-end development.',
        },
        {
          index: '03',
          id: 'certificates',
          title: 'Certificates',
          detail: 'Dedicated space ready for verified academic milestones, courses, and credentials.',
        },
        {
          index: '04',
          id: 'education',
          title: 'Education',
          detail: 'B.Sc. Computer Science — Data Science & AI at Alexandria National University.',
        },
      ],
    },
    contact: {
      eyebrow: 'Contact',
      heading: "Let's build something intelligent together.",
      subheading:
        'Available for Data Science & AI internships, technical collaborations, and freelance web projects.',
      emailCta: 'Send an Email',
      copyright: `© ${new Date().getFullYear()} Youssef Elsayed. Alexandria, Egypt.`,
    },
  },
  ar: {
    brand: 'يوسف السيد',
    nav: {
      home: 'الرئيسية',
      about: 'عنّي',
      projects: 'المشاريع',
      skills: 'المهارات',
      certificates: 'الشهادات',
      contact: 'تواصل',
    },
    hero: {
      greeting: 'أهلاً، أنا',
      firstName: 'يوسف',
      lastName: 'السيد',
      role: 'طالب علم البيانات والذكاء الاصطناعي',
      description: 'أحوّل البيانات إلى رؤى واضحة، والأفكار إلى حلول ذكية.',
      ctaPrimary: 'استعرض أعمالي',
      ctaSecondary: 'اعرف المزيد',
      scrollDown: 'مرّر للأسفل',
      lensHint: 'حرّك المؤشر فوق الصورة',
      portraitAlt: 'صورة شخصية ليوسف السيد ببدلة باللون الأخضر الداكن وصديري بيج',
    },
    portal: {
      eyebrow: 'جامعة الإسكندرية الأهلية · مصر',
      marqueeTop: 'علم البيانات  ·  الذكاء الاصطناعي  ·  تصميم رقمي متقن  ·  ',
      marqueeBottom: 'الإسكندرية  ·  تعلم الآلة  ·  علوم الحاسوب  ·  ',
      centerTag: 'يوسف السيد',
      caption: 'مرّر للأسفل لمشاهدة الانتقال التفاعلي بين القصة البصرية ومجالات التركيز.',
    },
    manifesto: {
      eyebrow: 'الرؤية والاتجاه',
      line1: 'أربط بين',
      line1Accent: 'البيانات',
      line2: 'لأبني ما يتجاوز',
      line2Accent: 'المألوف.',
      body: 'كطالب علوم حاسوب متخصص في علم البيانات والذكاء الاصطناعي، أجمع بين التفكير التحليلي والتصميم الرقمي النظيف لحل مشكلات واقعية.',
      ctaPrimary: 'تواصل معي',
      ctaSecondary: 'تعرّف عليّ أكثر',
    },
    about: {
      eyebrow: 'عنّي',
      headlinePrefix: 'أنا يوسف السيد، طالب في مجال',
      headlineAccent: 'علم البيانات والذكاء الاصطناعي',
      headlineSuffix: 'أبني تجارب وأنظمة رقمية عملية.',
      body1:
        'أدرس علوم الحاسوب في جامعة الإسكندرية الأهلية بمصر، وأركّز على تحويل البيانات المعقدة وتقنيات الذكاء الاصطناعي إلى حلول واضحة وموثوقة.',
      body2:
        'متاح لفرص التدريب والتعاون والمشاريع الحرة التي تجمع بين الهندسة الدقيقة والتصميم المميز.',
      focusItems: [
        {
          index: '01',
          id: 'projects',
          title: 'المشاريع',
          detail: 'مساحة مخصصة لدراسات حالة تحريرية تعرض مشاريع الذكاء الاصطناعي وتحليل البيانات وتطوير الويب.',
        },
        {
          index: '02',
          id: 'skills',
          title: 'المهارات',
          detail: 'بايثون، أساسيات علم البيانات وتعلّم الآلة، وتطوير واجهات الويب الحديثة.',
        },
        {
          index: '03',
          id: 'certificates',
          title: 'الشهادات',
          detail: 'قسم مخصص للشهادات الأكاديمية والدورات التدريبية المعتمدة.',
        },
        {
          index: '04',
          id: 'education',
          title: 'التعليم',
          detail: 'بكالوريوس علوم الحاسوب — علم البيانات والذكاء الاصطناعي بجامعة الإسكندرية الأهلية.',
        },
      ],
    },
    contact: {
      eyebrow: 'تواصل معي',
      heading: 'لنبني معاً شيئاً ذكياً ومؤثراً.',
      subheading:
        'متاح لفرص التدريب في علم البيانات والذكاء الاصطناعي، والتعاون التقني، ومشاريع الويب المستقلة.',
      emailCta: 'راسلني عبر البريد',
      copyright: `© ${new Date().getFullYear()} يوسف السيد. الإسكندرية، مصر.`,
    },
  },
};
