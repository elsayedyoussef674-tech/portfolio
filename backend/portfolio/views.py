from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import (
    Profile,
    Project,
    ProjectCategory,
    Skill,
    Certificate,
    Education,
    ContactMessage,
)

from .serializers import (
    ProfileSerializer,
    ProjectSerializer,
    ProjectCategorySerializer,
    SkillSerializer,
    CertificateSerializer,
    EducationSerializer,
    ContactMessageSerializer,
)


class ProfileDetailView(generics.RetrieveAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        return Profile.objects.first()


class ProjectListView(generics.ListAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return (
            Project.objects
            .filter(status=Project.ProjectStatus.PUBLISHED)
            .select_related("category")
            .prefetch_related("skills")
        )


class ProjectDetailView(generics.RetrieveAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Project.objects
            .filter(status=Project.ProjectStatus.PUBLISHED)
            .select_related("category")
            .prefetch_related("skills")
        )


class ProjectCategoryListView(generics.ListAPIView):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    permission_classes = [AllowAny]


class SkillListView(generics.ListAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [AllowAny]


class CertificateListView(generics.ListAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [AllowAny]


class EducationListView(generics.ListAPIView):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer
    permission_classes = [AllowAny]


class ContactMessageCreateView(generics.CreateAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]