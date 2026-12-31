import io
import os
import tempfile

from PIL import Image
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APIClient

from .media_utils import _gallery_references
from .models import Certificate, ContactMessage, MediaAsset, Project, ProjectCategory, Profile


@override_settings(
    REST_FRAMEWORK={
        "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
        "DEFAULT_THROTTLE_RATES": {"contact": "5/hour"},
    },
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "portfolio-tests",
        }
    },
)
class SecurityAndRegressionTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def authenticate_admin(self):
        user = get_user_model().objects.create_user(
            username="portfolio-admin", password="StrongPass123!", is_staff=True
        )
        self.client.force_authenticate(user)
        return user

    @staticmethod
    def image_upload(name="replacement.png", color="blue"):
        buffer = io.BytesIO()
        Image.new("RGB", (8, 8), color).save(buffer, "PNG")
        return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")

    @staticmethod
    def write_media_file(root, name, content=b"existing media"):
        path = os.path.join(root, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as media_file:
            media_file.write(content)
        return path

    @staticmethod
    def create_media_asset(name):
        return MediaAsset.objects.create(
            name=os.path.basename(name),
            file=name,
            content_type="image/png",
            size_bytes=12,
        )

    def test_contact_create_accepts_content_and_ignores_is_read(self):
        response = self.client.post(
            "/api/contact/",
            {
                "name": "Ali",
                "email": "ali@example.com",
                "subject": "Hello",
                "message": "A valid message body",
                "is_read": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        saved = ContactMessage.objects.get()
        self.assertEqual(saved.name, "Ali")
        self.assertFalse(saved.is_read)

    def test_contact_rate_limit_is_five_per_hour(self):
        payload = {
            "name": "Ali",
            "email": "ali@example.com",
            "subject": "Hello",
            "message": "A valid message body",
        }
        statuses = [
            self.client.post("/api/contact/", payload, format="json").status_code
            for _ in range(6)
        ]
        self.assertEqual(statuses, [201, 201, 201, 201, 201, 429])

    def test_login_rate_limit_is_five_per_fifteen_minutes(self):
        payload = {"identifier": "unknown", "password": "wrong"}
        statuses = [
            self.client.post("/api/auth/login/", payload, format="json").status_code
            for _ in range(6)
        ]
        self.assertEqual(statuses, [401, 401, 401, 401, 401, 429])

    def test_password_reset_rate_limit_is_three_per_hour(self):
        payload = {"email": "nobody@example.com"}
        statuses = [
            self.client.post("/api/auth/password-reset/", payload, format="json").status_code
            for _ in range(4)
        ]
        self.assertEqual(statuses, [200, 200, 200, 429])

    def test_media_library_is_admin_only(self):
        self.assertEqual(self.client.get("/api/media/").status_code, 403)
        self.authenticate_admin()
        self.assertEqual(self.client.get("/api/media/").status_code, 200)

    def test_category_delete_with_projects_returns_400(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Analytics", slug="analytics")
        Project.objects.create(title_en="Churn", slug="churn", category=category)
        response = self.client.delete(f"/api/categories/{category.pk}/")
        self.assertEqual(response.status_code, 400)
        self.assertIn("still has projects", str(response.data))

    def test_project_json_fields_require_string_lists_and_preserve_valid_data(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Analytics", slug="analytics")
        project = Project.objects.create(title_en="Churn", slug="churn", category=category)
        invalid = self.client.patch(
            "/api/projects/churn/",
            {"gallery": '[{"unexpected":"object"}]'},
            format="multipart",
        )
        self.assertEqual(invalid.status_code, 400)
        invalid_url = self.client.patch(
            "/api/projects/churn/",
            {"gallery": '["/media/not-an-image.txt"]'},
            format="multipart",
        )
        self.assertEqual(invalid_url.status_code, 400)
        valid = self.client.patch(
            "/api/projects/churn/",
            {"gallery": '["/media/churn.png"]', "goals_en": '["Improve retention"]'},
            format="multipart",
        )
        self.assertEqual(valid.status_code, 200)
        project.refresh_from_db()
        self.assertEqual(project.gallery, ["/media/churn.png"])
        self.assertEqual(project.goals_en, ["Improve retention"])

    def test_resume_requires_pdf_signature_extension_and_size(self):
        profile = Profile.objects.create(full_name="Test")
        invalid = SimpleUploadedFile("resume.pdf", b"not a pdf", content_type="application/pdf")
        response = self.client.patch(
            "/api/profile/",
            {"resume": invalid},
            format="multipart",
            HTTP_X_REQUESTED_WITH="XMLHttpRequest",
        )
        # Profile writes are admin-only.
        self.assertEqual(response.status_code, 403)
        self.authenticate_admin()
        invalid = SimpleUploadedFile("resume.pdf", b"not a pdf", content_type="application/pdf")
        response = self.client.patch("/api/profile/", {"resume": invalid}, format="multipart")
        self.assertEqual(response.status_code, 400)

    def test_django_admin_login_is_rate_limited(self):
        get_statuses = [self.client.get("/admin/login/").status_code for _ in range(10)]
        self.assertEqual(set(get_statuses), {200})

        payload = {"username": "unknown", "password": "wrong"}
        statuses = [
            self.client.post("/admin/login/", payload).status_code
            for _ in range(6)
        ]
        self.assertEqual(statuses, [200, 200, 200, 200, 200, 429])

    def test_remove_main_image_also_clears_cover(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Analytics", slug="analytics")
        project = Project.objects.create(
            title_en="Churn",
            slug="churn",
            category=category,
            cover_image="projects/covers/none.png",
        )
        response = self.client.patch(
            "/api/projects/churn/",
            {"remove_thumbnail": "true"},
            format="multipart",
        )
        self.assertEqual(response.status_code, 200)
        project.refresh_from_db()
        self.assertFalse(project.cover_image)

    def test_certificate_image_limit_and_file_cleanup(self):
        def png(side):
            buffer = io.BytesIO()
            Image.frombytes("RGB", (side, side), os.urandom(side * side * 3)).save(buffer, "PNG")
            return SimpleUploadedFile("c.png", buffer.getvalue(), content_type="image/png")

        self.authenticate_admin()
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            data = {"title_en": "Test certificate", "issuer": "Test issuer"}
            big = self.client.post(
                "/api/certificates/", {**data, "image": png(1800)}, format="multipart"
            )
            self.assertEqual(big.status_code, 400)

            made = self.client.post(
                "/api/certificates/", {**data, "image": png(10)}, format="multipart"
            )
            self.assertEqual(made.status_code, 201)
            certificate = Certificate.objects.get(pk=made.data["id"])
            first = certificate.image.path

            updated = self.client.patch(
                f"/api/certificates/{certificate.pk}/",
                {"image": png(12)},
                format="multipart",
            )
            self.assertEqual(updated.status_code, 200)
            certificate.refresh_from_db()
            second = certificate.image.path
            self.assertFalse(os.path.exists(first))

            deleted = self.client.delete(f"/api/certificates/{certificate.pk}/")
            self.assertEqual(deleted.status_code, 204)
            self.assertFalse(os.path.exists(second))

    def test_project_replacement_preserves_shared_thumbnail(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Shared", slug="shared")
        first = Project.objects.create(
            title_en="First",
            slug="first",
            category=category,
            thumbnail="projects/thumbnails/shared.png",
        )
        Project.objects.create(
            title_en="Second",
            slug="second",
            category=category,
            thumbnail="projects/thumbnails/shared.png",
        )

        buffer = io.BytesIO()
        Image.new("RGB", (8, 8), "blue").save(buffer, "PNG")
        replacement = SimpleUploadedFile(
            "replacement.png",
            buffer.getvalue(),
            content_type="image/png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = os.path.join(media, first.thumbnail.name)
            os.makedirs(os.path.dirname(old_path), exist_ok=True)
            with open(old_path, "wb") as old_file:
                old_file.write(b"old")

            response = self.client.patch(
                "/api/projects/first/",
                {"thumbnail": replacement},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(os.path.exists(old_path))

    def test_project_thumbnail_replacement_deletes_unshared_old_image(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Images", slug="replace-image")
        project = Project.objects.create(
            title_en="Replace image",
            slug="replace-image",
            category=category,
            thumbnail="projects/thumbnails/old.png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = self.write_media_file(media, project.thumbnail.name)
            response = self.client.patch(
                f"/api/projects/{project.slug}/",
                {"thumbnail": self.image_upload()},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            project.refresh_from_db()
            self.assertNotEqual(project.thumbnail.name, "projects/thumbnails/old.png")
            self.assertFalse(os.path.exists(old_path))

    def test_explicit_null_thumbnail_is_safe_and_keeps_cover_fallback(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Images", slug="null-thumbnail")
        project = Project.objects.create(
            title_en="Null image",
            slug="null-thumbnail",
            category=category,
            thumbnail="projects/thumbnails/old.png",
            cover_image="projects/covers/fallback.png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = self.write_media_file(media, project.thumbnail.name)
            response = self.client.patch(
                f"/api/projects/{project.slug}/",
                {"thumbnail": None},
                format="json",
            )
            self.assertEqual(response.status_code, 200)
            project.refresh_from_db()
            self.assertFalse(project.thumbnail)
            self.assertEqual(project.cover_image.name, "projects/covers/fallback.png")
            self.assertFalse(os.path.exists(old_path))

    def test_remove_thumbnail_clears_cover_and_deletes_unshared_files(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Images", slug="remove-thumbnail")
        project = Project.objects.create(
            title_en="Remove image",
            slug="remove-thumbnail",
            category=category,
            thumbnail="projects/thumbnails/remove.png",
            cover_image="projects/covers/remove.png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            thumbnail_path = self.write_media_file(media, project.thumbnail.name)
            cover_path = self.write_media_file(media, project.cover_image.name)
            response = self.client.patch(
                f"/api/projects/{project.slug}/",
                {"remove_thumbnail": "true"},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            project.refresh_from_db()
            self.assertFalse(project.thumbnail)
            self.assertFalse(project.cover_image)
            self.assertFalse(os.path.exists(thumbnail_path))
            self.assertFalse(os.path.exists(cover_path))

    def test_project_delete_removes_unshared_thumbnail(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Images", slug="delete-thumbnail")
        project = Project.objects.create(
            title_en="Delete image",
            slug="delete-thumbnail",
            category=category,
            thumbnail="projects/thumbnails/delete.png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            thumbnail_path = self.write_media_file(media, project.thumbnail.name)
            response = self.client.delete(f"/api/projects/{project.slug}/")
            self.assertEqual(response.status_code, 204)
            self.assertFalse(os.path.exists(thumbnail_path))

    def test_replaced_thumbnail_referenced_by_gallery_is_preserved(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Images", slug="gallery-thumbnail")
        project = Project.objects.create(
            title_en="Gallery reference",
            slug="gallery-thumbnail",
            category=category,
            thumbnail="projects/thumbnails/gallery-shared.png",
            gallery=["/media/projects/thumbnails/gallery-shared.png"],
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = self.write_media_file(media, project.thumbnail.name)
            response = self.client.patch(
                f"/api/projects/{project.slug}/",
                {"thumbnail": self.image_upload()},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(os.path.exists(old_path))

    def test_gallery_reference_supports_absolute_relative_and_encoded_urls(self):
        category = ProjectCategory.objects.create(name_en="Gallery", slug="gallery-urls")
        Project.objects.create(
            title_en="URL references",
            slug="gallery-urls",
            category=category,
            gallery=[
                "https://cdn.example.test/media/gallery/my%20image.png?size=large",
                "/media/gallery/my%20image.png",
                "media/gallery/my%20image.png",
                None,
                "http://[invalid",
                {"not": "a URL"},
            ],
        )
        self.assertTrue(_gallery_references("gallery/my image.png"))
        self.assertFalse(_gallery_references("../gallery/my image.png"))

    def test_media_asset_cannot_be_deleted_when_project_gallery_references_it(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Gallery", slug="asset-gallery")
        asset_name = "media-library/2026/12/gallery.png"
        asset = self.create_media_asset(asset_name)
        Project.objects.create(
            title_en="Gallery asset",
            slug="gallery-asset",
            category=category,
            gallery=[f"https://another-host.example/media/{asset_name}"],
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            asset_path = self.write_media_file(media, asset_name)
            response = self.client.delete(f"/api/media/{asset.pk}/")
            self.assertEqual(response.status_code, 400)
            self.assertTrue(os.path.exists(asset_path))
            self.assertTrue(MediaAsset.objects.filter(pk=asset.pk).exists())

    def test_media_asset_can_be_deleted_after_all_references_are_removed(self):
        self.authenticate_admin()
        category = ProjectCategory.objects.create(name_en="Gallery", slug="removed-reference")
        asset_name = "media-library/2026/12/unreferenced.png"
        asset = self.create_media_asset(asset_name)
        project = Project.objects.create(
            title_en="Former reference",
            slug="former-reference",
            category=category,
            gallery=[f"/media/{asset_name}"],
        )
        project.gallery = []
        project.save(update_fields=["gallery"])
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            asset_path = self.write_media_file(media, asset_name)
            response = self.client.delete(f"/api/media/{asset.pk}/")
            self.assertEqual(response.status_code, 204)
            self.assertFalse(os.path.exists(asset_path))
            self.assertFalse(MediaAsset.objects.filter(pk=asset.pk).exists())

    def test_media_asset_file_referenced_by_another_asset_is_preserved(self):
        self.authenticate_admin()
        asset_name = "media-library/2026/12/shared-asset.png"
        first = self.create_media_asset(asset_name)
        second = self.create_media_asset(asset_name)
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            asset_path = self.write_media_file(media, asset_name)
            response = self.client.delete(f"/api/media/{first.pk}/")
            self.assertEqual(response.status_code, 400)
            self.assertTrue(os.path.exists(asset_path))
            self.assertTrue(MediaAsset.objects.filter(pk=second.pk).exists())

    def test_certificate_replacement_preserves_shared_image(self):
        self.authenticate_admin()
        first = Certificate.objects.create(
            title_en="First",
            issuer="Issuer",
            image="certificates/shared.png",
        )
        Certificate.objects.create(
            title_en="Second",
            issuer="Issuer",
            image="certificates/shared.png",
        )
        buffer = io.BytesIO()
        Image.new("RGB", (8, 8), "green").save(buffer, "PNG")
        replacement = SimpleUploadedFile(
            "replacement.png",
            buffer.getvalue(),
            content_type="image/png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = os.path.join(media, first.image.name)
            os.makedirs(os.path.dirname(old_path), exist_ok=True)
            with open(old_path, "wb") as old_file:
                old_file.write(b"old")

            response = self.client.patch(
                f"/api/certificates/{first.pk}/",
                {"image": replacement},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(os.path.exists(old_path))

    def test_profile_replacement_preserves_shared_image(self):
        self.authenticate_admin()
        profile = Profile.objects.create(
            full_name="Youssef",
            profile_image="profile/images/shared.png",
        )
        category = ProjectCategory.objects.create(name_en="Shared", slug="profile-shared")
        Project.objects.create(
            title_en="Shared project",
            slug="profile-shared-project",
            category=category,
            thumbnail="profile/images/shared.png",
        )
        buffer = io.BytesIO()
        Image.new("RGB", (8, 8), "red").save(buffer, "PNG")
        replacement = SimpleUploadedFile(
            "replacement.png",
            buffer.getvalue(),
            content_type="image/png",
        )
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            old_path = os.path.join(media, profile.profile_image.name)
            os.makedirs(os.path.dirname(old_path), exist_ok=True)
            with open(old_path, "wb") as old_file:
                old_file.write(b"old")

            response = self.client.patch(
                "/api/profile/",
                {"profile_image": replacement},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(os.path.exists(old_path))

    def test_valid_pdf_is_accepted_and_malformed_pdf_is_rejected(self):
        self.authenticate_admin()
        profile = Profile.objects.create(full_name="Test")
        valid = SimpleUploadedFile(
            "resume.pdf",
            b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n",
            content_type="application/pdf",
        )
        response = self.client.patch(
            "/api/profile/",
            {"resume": valid},
            format="multipart",
        )
        self.assertEqual(response.status_code, 200)

        malformed = SimpleUploadedFile(
            "resume.pdf",
            b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n",
            content_type="application/pdf",
        )
        response = self.client.patch(
            "/api/profile/",
            {"resume": malformed},
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)
        profile.refresh_from_db()
        self.assertTrue(profile.resume.name.endswith(".pdf"))

    def test_password_reset_rejects_invalid_and_reused_tokens(self):
        user = get_user_model().objects.create_user(
            username="reset-admin",
            email="reset@example.com",
            password="StrongPass123!",
            is_staff=True,
        )
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        invalid = self.client.post(
            "/api/auth/password-reset/confirm/",
            {"uid": "invalid", "token": "invalid", "new_password": "AnotherStrongPass123!"},
            format="json",
        )
        self.assertEqual(invalid.status_code, 400)

        valid = self.client.post(
            "/api/auth/password-reset/confirm/",
            {"uid": uid, "token": token, "new_password": "AnotherStrongPass123!"},
            format="json",
        )
        self.assertEqual(valid.status_code, 200)

        reused = self.client.post(
            "/api/auth/password-reset/confirm/",
            {"uid": uid, "token": token, "new_password": "ThirdStrongPass123!"},
            format="json",
        )
        self.assertEqual(reused.status_code, 400)

    def test_health_endpoint_confirms_database_connectivity(self):
        response = self.client.get("/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "database": "connected"})
