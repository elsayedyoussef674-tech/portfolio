from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import ContactMessage, Project, ProjectCategory, Profile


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
