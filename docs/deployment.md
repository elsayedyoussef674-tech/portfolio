# Free production deployment

This repository keeps the existing local MariaDB workflow and adds a production path using Cloudflare Pages, Render, Neon PostgreSQL, and Cloudflare R2. Do not commit database exports, media files, or provider secrets.

## 1. Render API

Create the web service from the repository's `render.yaml` Blueprint. The service uses `backend/` as its root, installs the backend requirements, collects static files, applies migrations, and starts Gunicorn. Its health endpoint is `/health/`.

Set the following values in the Render service environment:

- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `DB_HOST`: the Neon PostgreSQL connection details. Keep `DB_PORT=5432`, `DB_SSLMODE=require`, and `DB_CONN_MAX_AGE=0`.
- `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, and `FRONTEND_URL`: the exact Cloudflare Pages production origin, including `https://` and no trailing slash. Example format: `https://your-project.pages.dev`.
- The five `R2_*` variables listed below.

The Blueprint generates `SECRET_KEY`. Keep `DEBUG=False`. Never paste secret values into GitHub, source files, or chat.

## 2. Neon PostgreSQL

Create a Neon project and database. Copy its host, database name, username, and password into the Render variables above. Production uses PostgreSQL; local development continues to use the existing MariaDB configuration. The first Render build applies the repository migrations to the empty Neon database.

## 3. Cloudflare R2 media

Create a private R2 bucket and an API token with object read/write access limited to that bucket. Configure:

- `R2_ACCESS_KEY_ID`: token access key ID.
- `R2_SECRET_ACCESS_KEY`: token secret.
- `R2_BUCKET_NAME`: bucket name.
- `R2_ENDPOINT_URL`: `https://<account-id>.r2.cloudflarestorage.com`.
- `R2_PUBLIC_URL`: the public bucket URL or custom domain used to serve media, with no trailing slash.

The Django storage backend activates only when all five values are present. Existing local media must be copied to R2 before the production site is considered complete; changing the database alone does not copy image or resume files.

## 4. Cloudflare Pages

Create a Pages project connected to this repository with:

- Build command: `npm run build`
- Build output directory: `dist`
- Build environment variable: `VITE_API_URL=/api`
- Runtime Pages Function variable: `DJANGO_API_ORIGIN=https://<your-render-service>.onrender.com`

The Pages Function proxies `/api/*` to Django so browser requests and admin session cookies stay same-origin. It also proxies `/media/*` as a fallback; production media should still be served from R2. Set the exact Pages origin in the Render CORS/CSRF/FRONTEND_URL variables.

## 5. Existing data migration — do this only after backup

The current MariaDB data includes portfolio content and may include admin accounts. Before any production import:

1. Back up the local MariaDB database and keep the backup outside the Git repository.
2. Export Django data to a local fixture outside the repository using Django's `dumpdata` with natural foreign and primary keys. Never commit that fixture.
3. Copy every file under `backend/media/` to the R2 bucket using the object key `media/<relative-path>` (for example, `media/projects/covers/cover.png`). Do not delete or rename local files.
4. Import the fixture into Neon only after verifying that the target is the new empty production database. Verify row counts and admin login before switching the public site.

Do not recreate records manually and do not point production at the local database. The exact remote import execution method must be confirmed against the created Render service before running it; never assume a production shell is available on a free instance.

## 6. Free-tier behavior and operational notes

- Render free web services can sleep after inactivity, so the first request after idle time can be slow.
- Neon and R2 have free-tier quotas; monitor usage in their dashboards.
- The local MariaDB database and local media directory remain the development source until production data and media have been verified.
- Password-reset email uses the existing configured email backend. Configure SMTP separately if password-reset emails are needed in production; the console backend is not a delivery service.
