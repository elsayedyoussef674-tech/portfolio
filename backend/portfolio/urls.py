from django.urls import path

from .views import (
    ProfileDetailView,
    ProjectListView,
    ProjectDetailView,
    ProjectCategoryListView,
    ProjectCategoryDetailView,
    SkillListView,
    SkillDetailView,
    CertificateListView,
    CertificateDetailView,
    EducationListView,
    EducationDetailView,
    ContactMessageCreateView,
    AdminContactMessageListView,
    AdminContactMessageDetailView,
    MediaAssetListView,
    MediaAssetDetailView,
    SiteSettingsDetailView,
    csrf_cookie,
    admin_session,
    admin_login,
    admin_logout,
    password_reset_request,
    password_reset_confirm,
    AdminActivityLogListCreateView,
)


urlpatterns = [
    path("auth/csrf/", csrf_cookie, name="auth-csrf"),
    path("auth/session/", admin_session, name="auth-session"),
    path("auth/login/", admin_login, name="auth-login"),
    path("auth/logout/", admin_logout, name="auth-logout"),
    path("auth/password-reset/", password_reset_request, name="password-reset"),
    path("auth/password-reset/confirm/", password_reset_confirm, name="password-reset-confirm"),

    path("profile/", ProfileDetailView.as_view(), name="profile"),
    path("settings/", SiteSettingsDetailView.as_view(), name="site-settings"),

    path("projects/", ProjectListView.as_view(), name="projects"),
    path("projects/<slug:slug>/", ProjectDetailView.as_view(), name="project-detail"),

    path("categories/", ProjectCategoryListView.as_view(), name="categories"),
    path("categories/<int:pk>/", ProjectCategoryDetailView.as_view(), name="category-detail"),
    path("skills/", SkillListView.as_view(), name="skills"),
    path("skills/<int:pk>/", SkillDetailView.as_view(), name="skill-detail"),

    path("certificates/", CertificateListView.as_view(), name="certificates"),
    path("certificates/<int:pk>/", CertificateDetailView.as_view(), name="certificate-detail"),
    path("education/", EducationListView.as_view(), name="education"),
    path("education/<int:pk>/", EducationDetailView.as_view(), name="education-detail"),

    path("media/", MediaAssetListView.as_view(), name="media"),
    path("media/<int:pk>/", MediaAssetDetailView.as_view(), name="media-detail"),

    path("contact/", ContactMessageCreateView.as_view(), name="contact"),
    path("admin/messages/", AdminContactMessageListView.as_view(), name="admin-messages"),
    path("admin/messages/<int:pk>/", AdminContactMessageDetailView.as_view(), name="admin-message-detail"),
    path("admin/activity/", AdminActivityLogListCreateView.as_view(), name="admin-activity"),
]
