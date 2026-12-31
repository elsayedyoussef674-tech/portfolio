"""Simple per-IP rate limiting backed by Django's configured cache."""
from functools import wraps

from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse


def client_ip(request):
    key = getattr(settings, "CLIENT_IP_META_KEY", "")
    return (key and request.META.get(key)) or request.META.get("REMOTE_ADDR", "")


def rate_limit(scope, limit, window):
    def decorator(view):
        @wraps(view)
        def wrapped(request, *args, **kwargs):
            key = f"rate:{scope}:{client_ip(request)}"
            cache.add(key, 0, window)
            if cache.incr(key) > limit:
                return JsonResponse({"detail": "Too many attempts. Try again later."}, status=429)
            return view(request, *args, **kwargs)
        return wrapped
    return decorator
