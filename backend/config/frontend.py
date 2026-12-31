"""Serve the built React app from Django, so the site and API share one origin."""
from django.conf import settings
from django.http import Http404
from django.views.static import serve


def frontend(request, path=""):
    root = settings.FRONTEND_DIST
    if path and (root / path).is_file():
        return serve(request, path, document_root=root)  # refuses paths outside root
    if "." in path.rsplit("/", 1)[-1] or not (root / "index.html").is_file():
        raise Http404("Not found. Run `npm run build` if the site itself is missing.")
    response = serve(request, "index.html", document_root=root)
    response["Cache-Control"] = "no-cache"
    return response
