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
)


class ProfileSerializer(serializers.ModelSerializer):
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

    def update(self, instance, validated_data):
        remove_thumbnail = validated_data.pop("remove_thumbnail", False)
        old_thumbnail = instance.thumbnail
        old_cover_image = instance.cover_image
        replacing_thumbnail = "thumbnail" in validated_data
        updated = super().update(instance, validated_data)

        if remove_thumbnail and not replacing_thumbnail:
            if old_thumbnail:
                old_thumbnail.delete(save=False)
            updated.thumbnail = None
            updated.save(update_fields=["thumbnail"])
        elif old_thumbnail and old_thumbnail.name != updated.thumbnail.name:
            old_thumbnail.delete(save=False)

        if old_cover_image and (not updated.cover_image or old_cover_image.name != updated.cover_image.name):
            old_cover_image.delete(save=False)

        return updated

    class Meta:
        model = Project
        fields = "__all__"


class CertificateSerializer(serializers.ModelSerializer):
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
        allowed_types = {"image/jpeg", "image/png", "image/webp"}
        if value.content_type not in allowed_types:
            raise serializers.ValidationError("Only JPG, PNG, and WebP images are allowed.")
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Image size must not exceed 5 MB.")
        return value

    def create(self, validated_data):
        uploaded = validated_data["file"]
        validated_data["content_type"] = uploaded.content_type
        validated_data["size_bytes"] = uploaded.size
        validated_data.setdefault("name", uploaded.name)
        return super().create(validated_data)


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "subject", "message", "is_read", "created_at")
        read_only_fields = ("id", "name", "email", "subject", "message", "created_at")
