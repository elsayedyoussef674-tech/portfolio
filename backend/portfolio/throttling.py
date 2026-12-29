"""Simple per-IP rate limiting backed by Django's configured cache."""
from functools import wraps

from django.core.cache import cache
from django.http import JsonResponse


def rate_limit(scope, limit, window):
    def decorator(view):
        @wraps(view)
        def wrapped(request, *args, **kwargs):
            key = f"rate:{scope}:{request.META.get('REMOTE_ADDR', '')}"
            cache.add(key, 0, window)
            if cache.incr(key) > limit:
                return JsonResponse({"detail": "Too many attempts. Try again later."}, status=429)
            return view(request, *args, **kwargs)
        return wrapped
    return decorator
