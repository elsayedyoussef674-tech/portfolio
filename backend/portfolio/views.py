import logging
from django.db.models import ProtectedError
from rest_framework import generics
from rest_framework.exceptions import ValidationError as APIValidationError
from rest_framework.throttling import AnonRateThrottle
from rest_framework.permissions import AllowAny, BasePermission, SAFE_METHODS

from .models import (
    Profile,
    Project,
    ProjectCategory,
    Skill,
    Certificate,
    Education,
    ContactMessage,
    MediaAsset,
    SiteSettings,
    ActivityLog,
)

from .throttling import client_ip, rate_limit
from .media_utils import delete_media_file_if_unreferenced, is_media_file_referenced

from .serializers import (
    ProfileSerializer,
    ProjectSerializer,
    ProjectCategorySerializer,
    SkillSerializer,
    CertificateSerializer,
    EducationSerializer,
    ContactMessageSerializer,
    ContactCreateSerializer,
    MediaAssetSerializer,
    SiteSettingsSerializer,
    ActivityLogSerializer,
)


logger = logging.getLogger(__name__)


class IsAdminOrReadOnly(BasePermission):
    """Allow public reads; require an authenticated staff user for mutations."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser)
        )


class IsAdminUserOnly(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser))


class ProfileDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_object(self):
        profile = Profile.objects.first()
        if profile:
            return profile
        if self.request.method not in SAFE_METHODS:
            return Profile.objects.create(full_name="")
        from rest_framework.exceptions import NotFound
        raise NotFound("Profile has not been configured yet.")


class SiteSettingsDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteSettingsSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_object(self):
        instance = SiteSettings.objects.first()
        if instance:
            return instance
        if self.request.method not in SAFE_METHODS:
            return SiteSettings.objects.create()
        return SiteSettings()


class ProjectListView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Project.objects.select_related("category").prefetch_related("skills")
        user = self.request.user
        if user.is_authenticated and (user.is_staff or user.is_superuser):
            return queryset
        return queryset.filter(status=Project.ProjectStatus.PUBLISHED)


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"

    def perform_destroy(self, instance):
        thumbnail = instance.thumbnail
        cover_image = instance.cover_image
        super().perform_destroy(instance)

        if thumbnail:
            delete_media_file_if_unreferenced(thumbnail.storage, thumbnail.name)
        if cover_image and cover_image.name != (thumbnail.name if thumbnail else None):
            delete_media_file_if_unreferenced(cover_image.storage, cover_image.name)

    def get_queryset(self):
        queryset = Project.objects.select_related("category").prefetch_related("skills")
        user = self.request.user
        if user.is_authenticated and (user.is_staff or user.is_superuser):
            return queryset
        return queryset.filter(status=Project.ProjectStatus.PUBLISHED)


class ProjectCategoryListView(generics.ListCreateAPIView):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class ProjectCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise APIValidationError({"detail": "This category still has projects. Move or delete them first."})


class SkillListView(generics.ListCreateAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [IsAdminOrReadOnly]


class SkillDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [IsAdminOrReadOnly]


class CertificateListView(generics.ListCreateAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [IsAdminOrReadOnly]


class CertificateDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_destroy(self, instance):
        image = instance.image
        super().perform_destroy(instance)
        if image:
            delete_media_file_if_unreferenced(image.storage, image.name)


class EducationListView(generics.ListCreateAPIView):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer
    permission_classes = [IsAdminOrReadOnly]


class EducationDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer
    permission_classes = [IsAdminOrReadOnly]


class MediaAssetListView(generics.ListCreateAPIView):
    queryset = MediaAsset.objects.all()
    serializer_class = MediaAssetSerializer
    permission_classes = [IsAdminUserOnly]


class MediaAssetDetailView(generics.RetrieveDestroyAPIView):
    queryset = MediaAsset.objects.all()
    serializer_class = MediaAssetSerializer
    permission_classes = [IsAdminUserOnly]

    def perform_destroy(self, instance):
        file_name = instance.file.name
        if is_media_file_referenced(file_name, exclude_media_asset_id=instance.pk):
            raise APIValidationError({
                "file": "This file is still used elsewhere. Remove its references before deleting it."
            })
        storage = instance.file.storage
        super().perform_destroy(instance)
        delete_media_file_if_unreferenced(storage, file_name)


class ContactRateThrottle(AnonRateThrottle):
    scope = "contact"
    rate = "5/hour"

    def get_ident(self, request):
        # Do not use X-Forwarded-For: visitors can put anything in it.
        return client_ip(request)


class ContactMessageCreateView(generics.CreateAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactCreateSerializer
    throttle_classes = [ContactRateThrottle]
    permission_classes = [AllowAny]


class AdminContactMessageListView(generics.ListAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [IsAdminUserOnly]


class AdminContactMessageDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [IsAdminUserOnly]
    http_method_names = ["get", "patch", "delete", "head", "options"]


# ---------------------------------------------------------------------------
# Admin authentication and password recovery
# ---------------------------------------------------------------------------
import json

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


def _json_body(request):
    try:
        return json.loads(request.body or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


@ensure_csrf_cookie
@require_GET
def csrf_cookie(request):
    return JsonResponse({"detail": "CSRF cookie set.", "csrfToken": get_token(request)})


@require_GET
def admin_session(request):
    user = request.user
    authenticated = bool(user.is_authenticated and (user.is_staff or user.is_superuser))
    return JsonResponse({
        "authenticated": authenticated,
        "username": user.get_username() if authenticated else None,
    })


@csrf_protect
@require_POST
@rate_limit('login', 5, 15 * 60)
def admin_login(request):
    data = _json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "Invalid request."}, status=400)

    identifier = str(data.get("identifier", "")).strip()
    password = str(data.get("password", ""))
    if not identifier or not password:
        return JsonResponse({"detail": "Enter your username/email and password."}, status=400)

    User = get_user_model()
    username = identifier
    if "@" in identifier:
        matching_user = User.objects.filter(email__iexact=identifier, is_active=True).first()
        username = matching_user.get_username() if matching_user else identifier

    user = authenticate(request, username=username, password=password)
    if user is None or not user.is_active or not (user.is_staff or user.is_superuser):
        return JsonResponse({"detail": "Invalid username/email or password."}, status=401)

    login(request, user)
    return JsonResponse({"authenticated": True, "username": user.get_username()})


@csrf_protect
@require_POST
def admin_logout(request):
    logout(request)
    return JsonResponse({"detail": "Signed out."})


@csrf_protect
@require_POST
@rate_limit('reset', 3, 60 * 60)
def password_reset_request(request):
    data = _json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "If an eligible account exists, a reset link will be sent."})

    email = str(data.get("email", "")).strip()
    User = get_user_model()
    user = User.objects.filter(
        email__iexact=email,
        is_active=True,
        is_staff=True,
    ).first() if email else None

    if user and user.email:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        reset_url = (
            f"{settings.FRONTEND_URL}/?reset_password=1"
            f"&uid={uid}&token={token}"
        )
        try:
            send_mail(
                subject="Reset your Portfolio Admin password",
                message=(
                    f"Hello {user.get_username()},\n\n"
                    "We received a request to reset your admin password. "
                    "Open the link below to choose a new password.\n\n"
                    f"{reset_url}\n\n"
                    "If you did not request this, you can ignore this email."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            # Same response either way, so a mail outage does not reveal which accounts exist.
            logger.exception("Password reset email could not be sent.")

    return JsonResponse({
        "detail": "If an eligible account exists, a reset link will be sent."
    })


@csrf_protect
@require_POST
@rate_limit("reset-confirm", 10, 60 * 60)
def password_reset_confirm(request):
    data = _json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "Invalid or expired reset link."}, status=400)

    uid = str(data.get("uid", ""))
    token = str(data.get("token", ""))
    new_password = str(data.get("new_password", ""))

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = get_user_model().objects.get(pk=user_id, is_active=True, is_staff=True)
    except (TypeError, ValueError, OverflowError, get_user_model().DoesNotExist):
        return JsonResponse({"detail": "Invalid or expired reset link."}, status=400)

    if not default_token_generator.check_token(user, token):
        return JsonResponse({"detail": "Invalid or expired reset link."}, status=400)

    try:
        validate_password(new_password, user=user)
    except ValidationError as error:
        return JsonResponse({"detail": " ".join(error.messages)}, status=400)

    user.set_password(new_password)
    user.save(update_fields=["password"])
    return JsonResponse({"detail": "Password has been reset successfully."})


class AdminActivityLogListCreateView(generics.ListCreateAPIView):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAdminUserOnly]

    def get_queryset(self):
        return ActivityLog.objects.order_by("-created_at")[:8]

    def perform_create(self, serializer):
        event_id = serializer.validated_data.get("event_id")
        if event_id:
            serializer.instance, _ = ActivityLog.objects.get_or_create(
                event_id=event_id,
                defaults={
                    "action_en": serializer.validated_data["action_en"],
                    "action_ar": serializer.validated_data["action_ar"],
                    "target": serializer.validated_data.get("target", ""),
                },
            )
        else:
            serializer.save()
