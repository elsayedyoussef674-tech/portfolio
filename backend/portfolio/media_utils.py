from urllib.parse import unquote, urlsplit

from django.conf import settings

from .models import Certificate, MediaAsset, Profile, Project


def _gallery_references(file_name):
    media_prefix = urlsplit(settings.MEDIA_URL).path.rstrip("/") + "/"
    for gallery in Project.objects.values_list("gallery", flat=True).iterator():
        if not isinstance(gallery, list):
            continue
        for value in gallery:
            if isinstance(value, str):
                path = unquote(urlsplit(value).path)
                if path.startswith(media_prefix) and path[len(media_prefix):] == file_name:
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
