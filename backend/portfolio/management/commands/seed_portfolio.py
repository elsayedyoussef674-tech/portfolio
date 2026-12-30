from datetime import date

from django.core.management.base import BaseCommand
from django.db import transaction

from portfolio.models import (
    Education,
    Profile,
    ProjectCategory,
    SiteSettings,
    Skill,
)


REAL_PROFILE_DEFAULTS = {
    "full_name": "Youssef Elsayed",
    "full_name_ar": "يوسف السيد",
    "role_en": "Data Science & AI Student",
    "role_ar": "طالب علم البيانات والذكاء الاصطناعي",
    "bio_en": "Turning data into insights, and ideas into intelligent solutions.",
    "bio_ar": "أحوّل البيانات إلى رؤى واضحة، والأفكار إلى حلول ذكية.",
    "about_en": "I'm Youssef Elsayed, a Data Science & AI student building practical, human-centered digital systems.",
    "about_ar": "أنا يوسف السيد، طالب في علم البيانات والذكاء الاصطناعي أبني أنظمة وتجارب رقمية عملية.",
    "about_intro_en": (
        "I am a Computer Science student specializing in Data Science and Artificial Intelligence "
        "at Alexandria National University, Egypt. I enjoy bridging analytical rigor with "
        "thoughtful product interfaces so data stories remain clear and actionable."
    ),
    "about_intro_ar": (
        "أنا طالب علوم حاسوب متخصص في علم البيانات والذكاء الاصطناعي بجامعة الإسكندرية الأهلية "
        "في مصر. أستمتع بالجمع بين الدقة التحليلية وتصميم الواجهات المدروس حتى تكون نتائج "
        "البيانات واضحة وقابلة للتنفيذ."
    ),
    "academic_background_en": (
        "My academic path centers on programming foundations, statistical thinking, relational "
        "databases, data wrangling, and core machine learning concepts — reinforced through "
        "hands-on analysis and small applied prototypes."
    ),
    "academic_background_ar": (
        "يرتكز مساري الأكاديمي على أساسيات البرمجة، والتفكير الإحصائي، وقواعد البيانات "
        "العلائقية، وتنظيف البيانات، ومفاهيم تعلّم الآلة الأساسية — مع التطبيق العملي عبر "
        "التحليل والنماذج الأولية."
    ),
    "interests_en": (
        "Exploratory data analysis, business intelligence dashboards, applied machine learning, "
        "natural language processing for Arabic content, and crafting minimal interactive web "
        "experiences."
    ),
    "interests_ar": (
        "تحليل البيانات الاستكشافي، ولوحات ذكاء الأعمال، وتطبيقات تعلّم الآلة، ومعالجة "
        "اللغة العربية طبيعياً، وبناء تجارب ويب تفاعلية حديثة وبسيطة."
    ),
    "career_goals_en": (
        "Building a focused career in Data Science & AI through meaningful internships, "
        "collaborative engineering teams, and freelance data or web projects that solve "
        "concrete real-world problems."
    ),
    "career_goals_ar": (
        "بناء مسيرة مهنية مركزة في علم البيانات والذكاء الاصطناعي من خلال فرص تدريب جادة، "
        "والعمل ضمن فرق هندسية متعاونة، ومشاريع حرة تحل مشكلات واقعية ملموسة."
    ),
    "approach_en": (
        "Start by framing the real question, validate the data quality before modeling, keep "
        "architectures maintainable, and communicate findings visually so anyone — technical or "
        "non-technical — can make better decisions."
    ),
    "approach_ar": (
        "أبدأ بصياغة السؤال الحقيقي، وأتحقق من جودة البيانات قبل النمذجة، وأحافظ على بساطة "
        "الحلول وقابليتها للصيانة، وأعرض النتائج بصرياً بوضوح ليسهل اتخاذ القرار."
    ),
    "location_en": "Alexandria, Egypt",
    "location_ar": "الإسكندرية، مصر",
    "email": "elsayedyoussef674@gmail.com",
    "github_url": "https://github.com/elsayedyoussef674-tech",
    "linkedin_url": "",
    "whatsapp_url": "",
}

REAL_SETTINGS_DEFAULTS = {
    "site_title": "Youssef Elsayed — Data Science & AI Portfolio",
    "site_tagline": "Turning data into insights, and ideas into intelligent solutions.",
    "default_language": "en",
    "default_theme": "dark",
    "meta_description": (
        "Personal portfolio of Youssef Elsayed, Computer Science student specializing in "
        "Data Science & Artificial Intelligence at Alexandria National University."
    ),
    "meta_keywords": (
        "Youssef Elsayed, Data Science, Artificial Intelligence, Python, SQL, Power BI, Portfolio"
    ),
    "owner_email": "elsayedyoussef674@gmail.com",
}

REAL_CATEGORIES = [
    {
        "name_en": "Data Analysis",
        "name_ar": "تحليل البيانات",
        "slug": "data-analysis",
        "display_order": 1,
    },
    {
        "name_en": "Machine Learning",
        "name_ar": "تعلّم الآلة",
        "slug": "machine-learning",
        "display_order": 2,
    },
    {
        "name_en": "Data Visualization",
        "name_ar": "تصوّر البيانات",
        "slug": "data-visualization",
        "display_order": 3,
    },
    {
        "name_en": "NLP & AI",
        "name_ar": "الذكاء الاصطناعي واللغة",
        "slug": "nlp-ai",
        "display_order": 4,
    },
]

REAL_SKILLS = [
    {"name_en": "Python", "category": Skill.SkillCategory.PROGRAMMING, "icon": "Code2", "display_order": 1},
    {"name_en": "SQL", "category": Skill.SkillCategory.PROGRAMMING, "icon": "Terminal", "display_order": 2},
    {"name_en": "Pandas", "category": Skill.SkillCategory.DATA_ANALYSIS, "icon": "Table2", "display_order": 1},
    {"name_en": "NumPy", "category": Skill.SkillCategory.DATA_ANALYSIS, "icon": "Sigma", "display_order": 2},
    {"name_en": "MySQL", "category": Skill.SkillCategory.DATABASES, "icon": "Database", "display_order": 1},
    {"name_en": "Matplotlib", "category": Skill.SkillCategory.DATA_VISUALIZATION, "icon": "LineChart", "display_order": 1},
    {"name_en": "Seaborn", "category": Skill.SkillCategory.DATA_VISUALIZATION, "icon": "BarChart3", "display_order": 2},
    {"name_en": "Power BI", "category": Skill.SkillCategory.DATA_VISUALIZATION, "icon": "PieChart", "display_order": 3},
    {"name_en": "Machine Learning Foundations", "category": Skill.SkillCategory.AI_ML, "icon": "BrainCircuit", "display_order": 1},
    {"name_en": "Exploratory Modeling", "category": Skill.SkillCategory.AI_ML, "icon": "Sparkles", "display_order": 2},
    {"name_en": "Git", "category": Skill.SkillCategory.TOOLS, "icon": "GitBranch", "display_order": 1},
    {"name_en": "GitHub", "category": Skill.SkillCategory.TOOLS, "icon": "Github", "display_order": 2},
]

REAL_EDUCATION = {
    "institution": "Alexandria National University",
    "institution_ar": "جامعة الإسكندرية الأهلية",
    "degree_en": "Bachelor's Degree in Computer Science",
    "degree_ar": "بكالوريوس علوم الحاسوب",
    "major_en": "Data Science & Artificial Intelligence",
    "major_ar": "علم البيانات والذكاء الاصطناعي",
    "location_en": "Alexandria, Egypt",
    "location_ar": "الإسكندرية، مصر",
    "description_en": (
        "Focused undergraduate program combining core computer science principles with "
        "statistical reasoning, database design, data analysis, and modern artificial intelligence."
    ),
    "description_ar": (
        "برنامج جامعي يجمع بين أساسيات علوم الحاسوب والتفكير الإحصائي وتصميم قواعد البيانات "
        "وتحليل البيانات ومفاهيم الذكاء الاصطناعي الحديثة."
    ),
    "coursework_en": [
        "Data Structures & Algorithms",
        "Database Management Systems",
        "Probability & Statistics",
        "Data Analysis & Visualization",
        "Machine Learning Fundamentals",
        "Object-Oriented Programming",
    ],
    "coursework_ar": [
        "هياكل البيانات والخوارزميات",
        "نظم إدارة قواعد البيانات",
        "الاحتمالات والإحصاء",
        "تحليل وتصوّر البيانات",
        "أساسيات تعلّم الآلة",
        "البرمجة كائنية التوجه",
    ],
    "start_date": date(2024, 9, 1),
    "end_date": None,
    "is_current": True,
    "display_order": 1,
}


class Command(BaseCommand):
    help = (
        "Seed real initial portfolio data (Profile, SiteSettings, ProjectCategories, "
        "Skills, Education) into the database without overwriting existing records."
    )

    @transaction.atomic
    def handle(self, *args, **options):
        summary = {
            "profile_created": 0,
            "settings_created": 0,
            "categories_created": 0,
            "skills_created": 0,
            "education_created": 0,
        }

        if not Profile.objects.exists():
            Profile.objects.create(**REAL_PROFILE_DEFAULTS)
            summary["profile_created"] = 1

        if not SiteSettings.objects.exists():
            SiteSettings.objects.create(**REAL_SETTINGS_DEFAULTS)
            summary["settings_created"] = 1

        for cat in REAL_CATEGORIES:
            exists = (
                ProjectCategory.objects.filter(slug=cat["slug"]).exists()
                or ProjectCategory.objects.filter(name_en__iexact=cat["name_en"]).exists()
            )
            if not exists:
                ProjectCategory.objects.create(**cat)
                summary["categories_created"] += 1

        for skill in REAL_SKILLS:
            if not Skill.objects.filter(name_en__iexact=skill["name_en"]).exists():
                Skill.objects.create(**skill)
                summary["skills_created"] += 1

        edu_exists = Education.objects.filter(
            institution__iexact=REAL_EDUCATION["institution"],
            degree_en__iexact=REAL_EDUCATION["degree_en"],
        ).exists()
        if not edu_exists:
            Education.objects.create(**REAL_EDUCATION)
            summary["education_created"] = 1

        self.stdout.write(
            self.style.SUCCESS(
                "Seed complete: "
                f"profile={summary['profile_created']}, "
                f"settings={summary['settings_created']}, "
                f"categories={summary['categories_created']}, "
                f"skills={summary['skills_created']}, "
                f"education={summary['education_created']}."
            )
        )
