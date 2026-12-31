from urllib.parse import unquote, urlsplit

from django.conf import settings

from .models import Certificate, MediaAsset, Profile, Project


def _gallery_references(file_name):
    if not isinstance(file_name, str) or not file_name:
        return False

    try:
        media_prefix = unquote(urlsplit(settings.MEDIA_URL).path).strip("/")
    except (TypeError, ValueError, UnicodeError):
        return False
    if not media_prefix or "\\" in media_prefix:
        return False
    media_prefix += "/"

    expected_path = file_name.lstrip("/")
    if "\\" in expected_path or any(part in {".", ".."} for part in expected_path.split("/")):
        return False

    for gallery in Project.objects.values_list("gallery", flat=True).iterator():
        if not isinstance(gallery, list):
            continue
        for value in gallery:
            if not isinstance(value, str):
                continue
            try:
                path = unquote(urlsplit(value).path).lstrip("/")
            except (TypeError, ValueError, UnicodeError):
                continue
            if "\\" in path or any(part in {".", ".."} for part in path.split("/")):
                continue
            if path.startswith(media_prefix) and path[len(media_prefix):] == expected_path:
                return True
    return False


def is_media_file_referenced(file_name, exclude_media_asset_id=None):
    if not file_name:
        return False
    if Profile.objects.filter(profile_image=file_name).exists():
        return True
    if Profile.objects.filter(resume=file_name).exists():
        return True
    if Project.objects.filter(thumbnail=file_name).exists():
        return True
    if Project.objects.filter(cover_image=file_name).exists():
        return True
    if Certificate.objects.filter(image=file_name).exists():
        return True

    assets = MediaAsset.objects.filter(file=file_name)
    if exclude_media_asset_id is not None:
        assets = assets.exclude(pk=exclude_media_asset_id)
    return assets.exists() or _gallery_references(file_name)


def delete_media_file_if_unreferenced(storage, file_name):
    if file_name and not is_media_file_referenced(file_name):
        storage.delete(file_name)
