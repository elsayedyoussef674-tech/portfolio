from urllib.parse import urlsplit

from PIL import Image, UnidentifiedImageError
from rest_framework import serializers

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
    ActivityLog,
)


def validate_image_file(image):
    if not image:
        return image

    if image.size > 5 * 1024 * 1024:
        raise serializers.ValidationError("Image size must not exceed 5 MB.")

    allowed_formats = {"JPEG", "PNG", "WEBP"}
    try:
        image.seek(0)
        with Image.open(image) as uploaded_image:
            image_format = uploaded_image.format
            if image_format not in allowed_formats:
                raise serializers.ValidationError("Only JPG, PNG, and WebP images are allowed.")
            uploaded_image.verify()
    except serializers.ValidationError:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError):
        raise serializers.ValidationError("The uploaded file is not a valid image.")
    finally:
        image.seek(0)

    return image


class ProfileSerializer(serializers.ModelSerializer):
    def validate_profile_image(self, value):
        return validate_image_file(value)

    def validate_resume(self, value):
        if not value:
            return value
        header = value.read(5)
        value.seek(0)
        if not value.name.lower().endswith(".pdf") or header != b"%PDF-":
            raise serializers.ValidationError("The resume must be a valid PDF file.")
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Resume size must not exceed 5 MB.")
        return value

    class Meta:
        model = Profile
        fields = "__all__"


class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = "__all__"


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = "__all__"


class ProjectSerializer(serializers.ModelSerializer):
    gallery = serializers.JSONField(required=False)
    goals_en = serializers.JSONField(required=False)
    goals_ar = serializers.JSONField(required=False)
    features_en = serializers.JSONField(required=False)
    features_ar = serializers.JSONField(required=False)
    results_en = serializers.JSONField(required=False)
    results_ar = serializers.JSONField(required=False)

    category = ProjectCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        source="category",
        queryset=ProjectCategory.objects.all(),
        write_only=True,
    )
    skills = SkillSerializer(many=True, read_only=True)
    skill_ids = serializers.PrimaryKeyRelatedField(
        source="skills",
        queryset=Skill.objects.all(),
        many=True,
        write_only=True,
        required=False,
    )

    remove_thumbnail = serializers.BooleanField(write_only=True, required=False, default=False)

    def validate_thumbnail(self, value):
        return validate_image_file(value)

    def validate_cover_image(self, value):
        return validate_image_file(value)

    def validate(self, attrs):
        list_fields = ("gallery", "goals_en", "goals_ar", "features_en", "features_ar", "results_en", "results_ar")
        for field in list_fields:
            if field in attrs and (
                not isinstance(attrs[field], list)
                or not all(isinstance(item, str) for item in attrs[field])
            ):
                raise serializers.ValidationError({field: "Expected a list of strings."})
        for url in attrs.get("gallery", []):
            parsed = urlsplit(url)
            is_absolute = parsed.scheme in ("http", "https") and bool(parsed.netloc)
            is_local = not parsed.scheme and not parsed.netloc and parsed.path.startswith("/") and not parsed.path.startswith("//")
            image_extensions = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif")
            if not (is_absolute or is_local) or not parsed.path.lower().endswith(image_extensions):
                raise serializers.ValidationError({"gallery": "Gallery entries must be safe image URLs."})
        return attrs

    def create(self, validated_data):
        # This UI-only flag applies to existing projects, not model creation.
        validated_data.pop("remove_thumbnail", None)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        remove_thumbnail = validated_data.pop("remove_thumbnail", False)
        old_thumbnail = instance.thumbnail
        old_cover_image = instance.cover_image
        replacing_thumbnail = "thumbnail" in validated_data

        # Removing the main image must also clear the cover; otherwise the cover
        # image is displayed as a fallback in the public project card.
        if remove_thumbnail and not replacing_thumbnail:
            validated_data["cover_image"] = None

        updated = super().update(instance, validated_data)

        if remove_thumbnail and not replacing_thumbnail:
            updated.thumbnail = None
            updated.save(update_fields=["thumbnail"])
            if old_thumbnail:
                delete_media_file_if_unreferenced(old_thumbnail.storage, old_thumbnail.name)
        elif old_thumbnail and old_thumbnail.name != updated.thumbnail.name:
            old_thumbnail.delete(save=False)

        if old_cover_image and (not updated.cover_image or old_cover_image.name != updated.cover_image.name):
            old_cover_image.delete(save=False)

        return updated

    class Meta:
        model = Project
        fields = "__all__"


class CertificateSerializer(serializers.ModelSerializer):
    def validate_image(self, value):
        return validate_image_file(value)

    def update(self, instance, validated_data):
        old_image = instance.image
        old_name = old_image.name if old_image else None
        updated = super().update(instance, validated_data)
        if old_name and (not updated.image or old_name != updated.image.name):
            old_image.storage.delete(old_name)
        return updated

    class Meta:
        model = Certificate
        fields = "__all__"


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = "__all__"


class MediaAssetSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    file = serializers.ImageField(write_only=True, required=True)

    class Meta:
        model = MediaAsset
        fields = ("id", "name", "file", "url", "content_type", "size_bytes", "folder", "uploaded_at")
        read_only_fields = ("id", "url", "content_type", "size_bytes", "uploaded_at")

    def get_url(self, obj):
        request = self.context.get("request")
        url = obj.file.url
        return request.build_absolute_uri(url) if request else url

    def validate_file(self, value):
        validate_image_file(value)
        expected_types = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp"}
        with Image.open(value) as uploaded_image:
            expected_type = expected_types[uploaded_image.format]
        if value.content_type != expected_type:
            raise serializers.ValidationError("The image content does not match its declared file type.")
        value.seek(0)
        return value

    def create(self, validated_data):
        uploaded = validated_data["file"]
        validated_data["content_type"] = uploaded.content_type
        validated_data["size_bytes"] = uploaded.size
        validated_data.setdefault("name", uploaded.name)
        return super().create(validated_data)


class ContactCreateSerializer(serializers.ModelSerializer):
    message = serializers.CharField(min_length=10, max_length=5000)

    class Meta:
        model = ContactMessage
        fields = ("name", "email", "subject", "message")


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "subject", "message", "is_read", "created_at")
        read_only_fields = ("id", "name", "email", "subject", "message", "created_at")


class SiteSettingsSerializer(serializers.ModelSerializer):
    def validate_site_title(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Site title is required.")
        return cleaned

    class Meta:
        model = SiteSettings
        fields = "__all__"


class ActivityLogSerializer(serializers.ModelSerializer):
    # Model fields with editable=False are read-only by default in DRF.
    # Accept the client-generated ID so retries remain idempotent.
    event_id = serializers.UUIDField(required=False)

    class Meta:
        model = ActivityLog
        fields = ("event_id", "action_en", "action_ar", "target", "created_at")
        read_only_fields = ("created_at",)
