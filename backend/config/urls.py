from django.contrib import admin
from django.urls import path, include, re_path
from django.views.static import serve
from django.conf import settings
from django.conf.urls.static import static
from django.views.decorators.cache import never_cache

from portfolio.throttling import rate_limit

from .frontend import frontend


limited_admin_login = rate_limit("django-admin-login", 5, 15 * 60)(admin.site.login)


@never_cache
def admin_login(request):
    if request.method == "POST":
        return limited_admin_login(request)
    return admin.site.login(request)


urlpatterns = [
    path("admin", frontend),  # the React dashboard; "admin/" stays Django's admin
    path("admin/login/", admin_login),
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
]


# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
elif settings.SERVE_MEDIA:
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]

# Must stay last.
urlpatterns += [re_path(r"^(?!api/|admin/|static/|media/)(?P<path>.*)$", frontend)]
