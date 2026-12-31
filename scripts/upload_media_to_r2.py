#!/usr/bin/env python3
"""Copy local Django media files to Cloudflare R2 without deleting anything.

Dry-run is the default. Use --apply to upload missing objects. Existing objects
are skipped unless --overwrite is explicitly supplied.
"""

import argparse
import mimetypes
import os
from pathlib import Path

import boto3
from botocore.exceptions import ClientError
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT / "backend"


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="perform uploads; otherwise only list files")
    parser.add_argument("--overwrite", action="store_true", help="replace objects that already exist in R2")
    parser.add_argument("--media-dir", type=Path, default=BACKEND_DIR / "media")
    return parser.parse_args()


def main():
    args = parse_args()
    load_dotenv(BACKEND_DIR / ".env")

    required = ("R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME", "R2_ENDPOINT_URL")
    missing = [name for name in required if not os.getenv(name)]
    if missing:
        raise SystemExit("Missing R2 environment variables: " + ", ".join(missing))

    media_dir = args.media_dir.resolve()
    if not media_dir.is_dir():
        raise SystemExit(f"Media directory does not exist: {media_dir}")

    files = sorted(path for path in media_dir.rglob("*") if path.is_file())
    print(f"Found {len(files)} local media files in {media_dir}")
    if not args.apply:
        for path in files:
            print(f"DRY RUN  {path.relative_to(media_dir).as_posix()}  ({path.stat().st_size} bytes)")
        print("Nothing uploaded. Re-run with --apply after checking the file list.")
        return

    client = boto3.client(
        "s3",
        endpoint_url=os.environ["R2_ENDPOINT_URL"],
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )
    bucket = os.environ["R2_BUCKET_NAME"]
    uploaded = skipped = 0

    for path in files:
        key = "media/" + path.relative_to(media_dir).as_posix()
        if not args.overwrite:
            try:
                client.head_object(Bucket=bucket, Key=key)
                print(f"SKIP     {key} (already exists)")
                skipped += 1
                continue
            except ClientError as error:
                code = str(error.response.get("Error", {}).get("Code", ""))
                status = error.response.get("ResponseMetadata", {}).get("HTTPStatusCode")
                if code not in {"404", "NoSuchKey", "NotFound"} and status != 404:
                    raise

        content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        client.upload_file(
            str(path),
            bucket,
            key,
            ExtraArgs={"ContentType": content_type, "CacheControl": "max-age=86400"},
        )
        print(f"UPLOADED {key}")
        uploaded += 1

    print(f"Finished: {uploaded} uploaded, {skipped} skipped. No remote objects were deleted.")


if __name__ == "__main__":
    main()
