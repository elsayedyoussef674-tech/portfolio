from django.urls import path

from .views import (
    ProfileDetailView,
    ProjectListView,
    ProjectDetailView,
    ProjectCategoryListView,
    SkillListView,
    CertificateListView,
    EducationListView,
    ContactMessageCreateView,
)


urlpatterns = [
    path("profile/", ProfileDetailView.as_view(), name="profile"),

    path("projects/", ProjectListView.as_view(), name="projects"),
    path("projects/<slug:slug>/", ProjectDetailView.as_view(), name="project-detail"),

    path("categories/", ProjectCategoryListView.as_view(), name="categories"),
    path("skills/", SkillListView.as_view(), name="skills"),

    path("certificates/", CertificateListView.as_view(), name="certificates"),
    path("education/", EducationListView.as_view(), name="education"),

    path("contact/", ContactMessageCreateView.as_view(), name="contact"),
]