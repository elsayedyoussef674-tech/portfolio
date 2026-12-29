from django.contrib import admin
from .models import (
    Profile,
    ProjectCategory,
    Project,
    Skill,
    Certificate,
    Education,
    ContactMessage,
    MediaAsset,
    SiteSettings,
)


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "updated_at")
    search_fields = ("full_name", "email")
    readonly_fields = ("updated_at",)


@admin.register(ProjectCategory)
class ProjectCategoryAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_ar", "slug", "display_order")
    search_fields = ("name_en", "name_ar")
    prepopulated_fields = {"slug": ("name_en",)}
    ordering = ("display_order",)


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_ar", "category", "display_order")
    list_filter = ("category",)
    search_fields = ("name_en", "name_ar")
    ordering = ("display_order",)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        "title_en",
        "category",
        "status",
        "is_featured",
        "display_order",
        "created_at",
    )

    list_filter = ("status", "is_featured", "category")
    search_fields = ("title_en", "title_ar", "description_en")
    prepopulated_fields = {"slug": ("title_en",)}
    filter_horizontal = ("skills",)

    readonly_fields = ("created_at", "updated_at")

    ordering = ("display_order", "-created_at")


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ("title_en", "issuer", "credential_id", "issue_date")
    search_fields = ("title_en", "title_ar", "issuer", "credential_id")
    readonly_fields = ("created_at",)


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = (
        "institution",
        "degree_en",
        "start_date",
        "end_date",
        "is_current",
    )

    list_filter = ("is_current",)
    search_fields = ("institution", "institution_ar", "degree_en", "degree_ar")
    ordering = ("display_order", "-start_date")


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    list_display = ("name", "folder", "content_type", "size_bytes", "uploaded_at")
    list_filter = ("folder", "content_type", "uploaded_at")
    search_fields = ("name",)
    readonly_fields = ("uploaded_at", "size_bytes", "content_type")
    ordering = ("-uploaded_at",)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "subject", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    search_fields = ("name", "email", "subject", "message")

    readonly_fields = ("name", "email", "subject", "message", "created_at")

    ordering = ("-created_at",)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("site_title", "default_language", "default_theme", "updated_at")
    readonly_fields = ("updated_at",)