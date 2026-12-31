from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.db import connections
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET

from portfolio.throttling import rate_limit


limited_admin_login = rate_limit("django-admin-login", 5, 15 * 60)(admin.site.login)


@never_cache
def admin_login(request):
    if request.method == "POST":
        return limited_admin_login(request)
    return admin.site.login(request)


@require_GET
@never_cache
def health_check(request):
    try:
        connections["default"].ensure_connection()
    except Exception:
        return JsonResponse({"status": "unhealthy", "database": "unavailable"}, status=503)
    return JsonResponse({"status": "ok", "database": "connected"})


urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("admin/login/", admin_login),
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
]

if settings.DEBUG and not getattr(settings, "R2_CONFIGURED", False):
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
