from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.decorators.cache import never_cache

from portfolio.throttling import rate_limit


limited_admin_login = rate_limit("django-admin-login", 5, 15 * 60)(admin.site.login)


@never_cache
def admin_login(request):
    if request.method == "POST":
        return limited_admin_login(request)
    return admin.site.login(request)


urlpatterns = [
    path("admin/login/", admin_login),
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
]


# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
