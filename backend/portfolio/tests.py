from pathlib import Path
from unittest.mock import patch
import io
import os
import tempfile

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import ActivityLog, Certificate, ContactMessage, Education, MediaAsset, Project, ProjectCategory, Profile, SiteSettings, Skill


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
        response = self.client.get("/api/media/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, [])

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


    def test_image_uploads_reject_fake_or_corrupt_image_content(self):
        self.authenticate_admin()
        fake_png = SimpleUploadedFile(
            "fake.png",
            b"this is not a real image",
            content_type="image/png",
        )

        profile_response = self.client.patch(
            "/api/profile/", {"profile_image": fake_png}, format="multipart"
        )
        self.assertEqual(profile_response.status_code, 400)

        category = ProjectCategory.objects.create(name_en="Analytics", slug="image-check")
        project = Project.objects.create(
            title_en="Image validation", slug="image-validation", category=category
        )
        fake_thumbnail = SimpleUploadedFile(
            "thumbnail.png",
            b"not a png file",
            content_type="image/png",
        )
        project_response = self.client.patch(
            f"/api/projects/{project.slug}/",
            {"thumbnail": fake_thumbnail},
            format="multipart",
        )
        self.assertEqual(project_response.status_code, 400)

        media_response = self.client.post(
            "/api/media/",
            {
                "file": SimpleUploadedFile(
                    "media.png", b"not an image", content_type="image/png"
                ),
                "name": "Fake image",
                "folder": "projects",
            },
            format="multipart",
        )
        self.assertEqual(media_response.status_code, 400)

    def test_media_library_cannot_delete_files_used_by_projects_or_gallery(self):
        def png():
            buffer = io.BytesIO()
            Image.new("RGB", (8, 8), "white").save(buffer, "PNG")
            return SimpleUploadedFile("shared.png", buffer.getvalue(), content_type="image/png")

        self.authenticate_admin()
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            uploaded = self.client.post(
                "/api/media/",
                {"file": png(), "name": "Shared image", "folder": "projects"},
                format="multipart",
            )
            self.assertEqual(uploaded.status_code, 201)
            asset = MediaAsset.objects.get(pk=uploaded.data["id"])
            file_path = asset.file.path
            file_url = asset.file.url

            category = ProjectCategory.objects.create(name_en="Analytics", slug="shared-media")
            project = Project.objects.create(
                title_en="Shared image project",
                slug="shared-image-project",
                category=category,
                thumbnail=asset.file.name,
            )

            blocked_thumbnail = self.client.delete(f"/api/media/{asset.pk}/")
            self.assertEqual(blocked_thumbnail.status_code, 400)
            self.assertTrue(os.path.exists(file_path))
            self.assertTrue(MediaAsset.objects.filter(pk=asset.pk).exists())

            project.thumbnail = None
            project.gallery = [file_url]
            project.save(update_fields=["thumbnail", "gallery"])
            blocked_gallery = self.client.delete(f"/api/media/{asset.pk}/")
            self.assertEqual(blocked_gallery.status_code, 400)
            self.assertTrue(os.path.exists(file_path))

            project.delete()
            deleted = self.client.delete(f"/api/media/{asset.pk}/")
            self.assertEqual(deleted.status_code, 204)
            self.assertFalse(os.path.exists(file_path))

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

    def test_site_settings_public_read_and_admin_update(self):
        public_get = self.client.get("/api/settings/")
        self.assertEqual(public_get.status_code, 200)
        self.assertEqual(public_get.data["default_language"], "en")
        self.assertEqual(public_get.data["default_theme"], "dark")

        anon_patch = self.client.patch(
            "/api/settings/",
            {"site_title": "Hacked Title"},
            format="json",
        )
        self.assertEqual(anon_patch.status_code, 403)

        self.authenticate_admin()
        invalid_patch = self.client.patch(
            "/api/settings/",
            {"site_title": "   "},
            format="json",
        )
        self.assertEqual(invalid_patch.status_code, 400)

        valid_patch = self.client.patch(
            "/api/settings/",
            {
                "site_title": "Youssef Portfolio",
                "site_tagline": "Data & AI",
                "default_language": "ar",
                "default_theme": "light",
                "meta_description": "Custom description",
                "meta_keywords": "AI, Data",
                "owner_email": "owner@example.com",
            },
            format="json",
        )
        self.assertEqual(valid_patch.status_code, 200)
        self.assertEqual(SiteSettings.objects.count(), 1)

        self.client.force_authenticate(None)
        public_after = self.client.get("/api/settings/")
        self.assertEqual(public_after.status_code, 200)
        self.assertEqual(public_after.data["site_title"], "Youssef Portfolio")
        self.assertEqual(public_after.data["default_language"], "ar")
        self.assertEqual(public_after.data["default_theme"], "light")
        self.assertEqual(public_after.data["meta_description"], "Custom description")

    def test_education_persists_arabic_institution(self):
        self.authenticate_admin()
        created = self.client.post(
            "/api/education/",
            {
                "institution": "Alexandria National University",
                "institution_ar": "جامعة الإسكندرية الأهلية",
                "degree_en": "B.Sc. Computer Science",
                "degree_ar": "بكالوريوس علوم الحاسوب",
                "start_date": "2024-09-01",
                "is_current": True,
                "display_order": 1,
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.data["institution_ar"], "جامعة الإسكندرية الأهلية")
        edu = Education.objects.get(pk=created.data["id"])
        self.assertEqual(edu.institution_ar, "جامعة الإسكندرية الأهلية")

        self.client.force_authenticate(None)
        listed = self.client.get("/api/education/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data[0]["institution_ar"], "جامعة الإسكندرية الأهلية")

    def test_certificate_persists_credential_id(self):
        self.authenticate_admin()
        created = self.client.post(
            "/api/certificates/",
            {
                "title_en": "Deep Learning Specialization",
                "issuer": "Coursera",
                "credential_id": "CRED-98765",
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.data["credential_id"], "CRED-98765")
        cert = Certificate.objects.get(pk=created.data["id"])
        self.assertEqual(cert.credential_id, "CRED-98765")

        self.client.force_authenticate(None)
        listed = self.client.get("/api/certificates/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data[0]["credential_id"], "CRED-98765")

    def test_partial_updates_preserve_education_and_certificate_dates(self):
        self.authenticate_admin()
        edu = Education.objects.create(
            institution="ANU",
            degree_en="B.Sc.",
            start_date="2024-09-15",
            end_date="2028-06-30",
            is_current=False,
        )
        cert = Certificate.objects.create(
            title_en="ML Cert",
            issuer="Coursera",
            issue_date="2025-05-20",
        )

        edu_patch = self.client.patch(
            f"/api/education/{edu.pk}/",
            {"degree_en": "B.Sc. Honors"},
            format="json",
        )
        self.assertEqual(edu_patch.status_code, 200)
        edu.refresh_from_db()
        self.assertEqual(str(edu.start_date), "2024-09-15")
        self.assertEqual(str(edu.end_date), "2028-06-30")

        cert_patch = self.client.patch(
            f"/api/certificates/{cert.pk}/",
            {"credential_id": "NEW-123"},
            format="json",
        )
        self.assertEqual(cert_patch.status_code, 200)
        cert.refresh_from_db()
        self.assertEqual(str(cert.issue_date), "2025-05-20")

    def test_seed_portfolio_is_idempotent_and_preserves_existing_values(self):
        Profile.objects.create(full_name="Existing Name", email="custom@example.com")
        Skill.objects.create(name_en="Python", category=Skill.SkillCategory.TOOLS, icon="Terminal", display_order=99)

        call_command("seed_portfolio")
        call_command("seed_portfolio")

        self.assertEqual(Profile.objects.count(), 1)
        profile = Profile.objects.get()
        self.assertEqual(profile.full_name, "Existing Name")
        self.assertEqual(profile.email, "custom@example.com")

        self.assertEqual(SiteSettings.objects.count(), 1)
        self.assertEqual(ProjectCategory.objects.count(), 4)
        self.assertEqual(Skill.objects.count(), 12)
        python_skill = Skill.objects.get(name_en="Python")
        self.assertEqual(python_skill.display_order, 99)
        self.assertEqual(python_skill.category, Skill.SkillCategory.TOOLS)

        self.assertEqual(Education.objects.count(), 1)
        self.assertEqual(Education.objects.get().institution_ar, "جامعة الإسكندرية الأهلية")
        self.assertEqual(Project.objects.count(), 0)
        self.assertEqual(Certificate.objects.count(), 0)

    def test_profile_allows_clearing_optional_fields(self):
        self.authenticate_admin()
        Profile.objects.create(
            full_name="Youssef",
            email="y@example.com",
            github_url="https://github.com/example",
            linkedin_url="https://linkedin.com/in/example",
            location_en="Alexandria",
        )
        patched = self.client.patch(
            "/api/profile/",
            {
                "email": "",
                "github_url": "",
                "linkedin_url": "",
                "location_en": "",
            },
            format="json",
        )
        self.assertEqual(patched.status_code, 200)
        self.assertEqual(patched.data["email"], "")
        self.assertEqual(patched.data["github_url"], "")
        self.assertEqual(patched.data["linkedin_url"], "")
        self.assertEqual(patched.data["location_en"], "")

        self.client.force_authenticate(None)
        fetched = self.client.get("/api/profile/")
        self.assertEqual(fetched.status_code, 200)
        self.assertEqual(fetched.data["email"], "")
        self.assertEqual(fetched.data["github_url"], "")
        self.assertEqual(fetched.data["linkedin_url"], "")
        self.assertEqual(fetched.data["location_en"], "")


    def test_admin_activity_log_is_persistent_and_admin_only(self):
        import uuid

        event_id = str(uuid.uuid4())
        self.assertEqual(self.client.get("/api/admin/activity/").status_code, 403)
        self.authenticate_admin()
        created = self.client.post(
            "/api/admin/activity/",
            {
                "event_id": event_id,
                "action_en": "Added project",
                "action_ar": "تمت إضافة مشروع",
                "target": "Test Project",
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(ActivityLog.objects.count(), 1)

        # Replaying the same event ID must not create duplicate activity rows.
        duplicate = self.client.post(
            "/api/admin/activity/",
            {
                "event_id": event_id,
                "action_en": "Added project",
                "action_ar": "تمت إضافة مشروع",
                "target": "Test Project",
            },
            format="json",
        )
        self.assertEqual(duplicate.status_code, 201)
        self.assertEqual(ActivityLog.objects.count(), 1)

        listed = self.client.get("/api/admin/activity/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data[0]["event_id"], event_id)
        self.assertEqual(listed.data[0]["target"], "Test Project")


class ReleaseTests(TestCase):
    def setUp(self):
        cache.clear()

    def test_reset_response_is_the_same_when_mail_fails(self):
        get_user_model().objects.create_user("o", "o@example.com", "StrongPass123!", is_staff=True)
        with patch("portfolio.views.send_mail", side_effect=OSError("down")), self.assertLogs("portfolio.views"):
            responses = [
                self.client.post("/api/auth/password-reset/", {"email": email}, content_type="application/json")
                for email in ("o@example.com", "nobody@example.com")
            ]
        self.assertEqual({r.status_code for r in responses}, {200})

    @override_settings(CLIENT_IP_META_KEY="HTTP_X_REAL_IP")
    def test_rate_limit_is_per_visitor_behind_proxy(self):
        def login(ip):
            body = {"identifier": "a", "password": "b"}
            return self.client.post("/api/auth/login/", body, content_type="application/json", HTTP_X_REAL_IP=ip).status_code

        self.assertEqual([login("1.1.1.1") for _ in range(6)][-1], 429)
        self.assertEqual(login("2.2.2.2"), 401)

    def test_django_serves_the_built_frontend(self):
        with tempfile.TemporaryDirectory() as folder, override_settings(FRONTEND_DIST=Path(folder)):
            Path(folder, "index.html").write_text("<p>app</p>")
            for url in ("/", "/admin"):
                response = self.client.get(url)
                self.assertEqual(b"".join(response.streaming_content), b"<p>app</p>")
            for url in ("/missing.png", "/api/nope/", "/..%2Fmanage.py"):
                self.assertEqual(self.client.get(url).status_code, 404)
