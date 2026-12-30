import uuid

from django.db import models


class Profile(models.Model):
    full_name = models.CharField(max_length=150)
    full_name_ar = models.CharField(max_length=150, blank=True)
    role_en = models.CharField(max_length=150, blank=True)
    role_ar = models.CharField(max_length=150, blank=True)

    bio_en = models.TextField(blank=True)
    bio_ar = models.TextField(blank=True)

    about_en = models.TextField(blank=True)
    about_ar = models.TextField(blank=True)
    about_intro_en = models.TextField(blank=True)
    about_intro_ar = models.TextField(blank=True)
    academic_background_en = models.TextField(blank=True)
    academic_background_ar = models.TextField(blank=True)
    interests_en = models.TextField(blank=True)
    interests_ar = models.TextField(blank=True)
    career_goals_en = models.TextField(blank=True)
    career_goals_ar = models.TextField(blank=True)
    approach_en = models.TextField(blank=True)
    approach_ar = models.TextField(blank=True)
    location_en = models.CharField(max_length=200, blank=True)
    location_ar = models.CharField(max_length=200, blank=True)

    email = models.EmailField(blank=True)
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    whatsapp_url = models.URLField(blank=True, default="")

    profile_image = models.ImageField(
        upload_to="profile/images/",
        blank=True,
        null=True
    )

    resume = models.FileField(
        upload_to="profile/resumes/",
        blank=True,
        null=True
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profile"
        verbose_name_plural = "Profile"

    def __str__(self):
        return self.full_name


class MediaAsset(models.Model):
    class Folder(models.TextChoices):
        PORTRAITS = "portraits", "Portraits"
        PROJECTS = "projects", "Projects"
        CERTIFICATES = "certificates", "Certificates"

    name = models.CharField(max_length=255)
    file = models.ImageField(upload_to="media-library/%Y/%m/")
    content_type = models.CharField(max_length=100)
    size_bytes = models.PositiveBigIntegerField()
    folder = models.CharField(max_length=20, choices=Folder.choices, default=Folder.PROJECTS)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return self.name


class ProjectCategory(models.Model):
    name_en = models.CharField(max_length=100)
    name_ar = models.CharField(max_length=100, blank=True)
    slug = models.SlugField(unique=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "name_en"]
        verbose_name_plural = "Project Categories"

    def __str__(self):
        return self.name_en


class Skill(models.Model):

    class SkillCategory(models.TextChoices):
        PROGRAMMING = "programming", "Programming Languages"
        DATA_ANALYSIS = "data_analysis", "Data Analysis"
        DATABASES = "databases", "Databases"
        DATA_VISUALIZATION = "data_visualization", "Data Visualization"
        AI_ML = "ai_ml", "AI & Machine Learning"
        TOOLS = "tools", "Tools & Technologies"

    name_en = models.CharField(max_length=100)
    name_ar = models.CharField(max_length=100, blank=True)

    category = models.CharField(
        max_length=30,
        choices=SkillCategory.choices,
        default=SkillCategory.TOOLS
    )

    icon = models.CharField(max_length=100, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "name_en"]

    def __str__(self):
        return self.name_en


class Project(models.Model):

    class ProjectStatus(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"

    title_en = models.CharField(max_length=200)
    title_ar = models.CharField(max_length=200, blank=True)

    slug = models.SlugField(unique=True)

    summary_en = models.CharField(max_length=300, blank=True)
    summary_ar = models.CharField(max_length=300, blank=True)

    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)
    problem_statement_en = models.TextField(blank=True)
    problem_statement_ar = models.TextField(blank=True)
    goals_en = models.JSONField(default=list, blank=True)
    goals_ar = models.JSONField(default=list, blank=True)
    implementation_details_en = models.TextField(blank=True)
    implementation_details_ar = models.TextField(blank=True)
    features_en = models.JSONField(default=list, blank=True)
    features_ar = models.JSONField(default=list, blank=True)
    results_en = models.JSONField(default=list, blank=True)
    results_ar = models.JSONField(default=list, blank=True)
    year = models.CharField(max_length=4, blank=True, default="")
    gallery = models.JSONField(default=list, blank=True)

    category = models.ForeignKey(
        ProjectCategory,
        on_delete=models.PROTECT,
        related_name="projects"
    )

    skills = models.ManyToManyField(
        Skill,
        related_name="projects",
        blank=True
    )

    thumbnail = models.ImageField(
        upload_to="projects/thumbnails/",
        blank=True,
        null=True
    )

    cover_image = models.ImageField(
        upload_to="projects/covers/",
        blank=True,
        null=True
    )

    github_url = models.URLField(blank=True)
    demo_url = models.URLField(blank=True)

    status = models.CharField(
        max_length=10,
        choices=ProjectStatus.choices,
        default=ProjectStatus.DRAFT
    )

    is_featured = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return self.title_en


class Certificate(models.Model):
    title_en = models.CharField(max_length=200)
    title_ar = models.CharField(max_length=200, blank=True)

    issuer = models.CharField(max_length=200)
    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)

    issue_date = models.DateField(blank=True, null=True)
    credential_id = models.CharField(max_length=150, blank=True, default="")
    credential_url = models.URLField(blank=True)

    image = models.ImageField(
        upload_to="certificates/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-issue_date", "-created_at"]

    def __str__(self):
        return self.title_en


class Education(models.Model):
    institution = models.CharField(max_length=200)
    institution_ar = models.CharField(max_length=200, blank=True, default="")
    degree_en = models.CharField(max_length=200)
    degree_ar = models.CharField(max_length=200, blank=True)

    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)

    major_en = models.CharField(max_length=200, blank=True)
    major_ar = models.CharField(max_length=200, blank=True)
    location_en = models.CharField(max_length=200, blank=True)
    location_ar = models.CharField(max_length=200, blank=True)
    coursework_en = models.JSONField(default=list, blank=True)
    coursework_ar = models.JSONField(default=list, blank=True)

    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)

    is_current = models.BooleanField(default=False)

    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "-start_date"]

    def __str__(self):
        return f"{self.degree_en} - {self.institution}"


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()

    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.subject}"


class SiteSettings(models.Model):
    class LanguageChoices(models.TextChoices):
        EN = "en", "English"
        AR = "ar", "Arabic"

    class ThemeChoices(models.TextChoices):
        DARK = "dark", "Dark"
        LIGHT = "light", "Light"

    site_title = models.CharField(
        max_length=200,
        default="Youssef Elsayed — Data Science & AI Portfolio",
    )
    site_tagline = models.CharField(max_length=300, blank=True, default="")
    default_language = models.CharField(
        max_length=5,
        choices=LanguageChoices.choices,
        default=LanguageChoices.EN,
    )
    default_theme = models.CharField(
        max_length=10,
        choices=ThemeChoices.choices,
        default=ThemeChoices.DARK,
    )
    meta_description = models.TextField(blank=True, default="")
    meta_keywords = models.CharField(max_length=500, blank=True, default="")
    owner_email = models.EmailField(blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def __str__(self):
        return self.site_title

class ActivityLog(models.Model):
    event_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    action_en = models.CharField(max_length=200)
    action_ar = models.CharField(max_length=200)
    target = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Activity Log"
        verbose_name_plural = "Activity Logs"

    def __str__(self):
        return f"{self.action_en}: {self.target}"
