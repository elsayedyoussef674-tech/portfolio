# Portfolio

React (Vite) front end and a Django REST back end.

## Run locally
    cd backend && pip install -r requirements.txt && python manage.py migrate && python manage.py runserver
    npm ci && npm run dev      # second terminal, http://localhost:3000

## Deploy to PythonAnywhere (free, SQLite)
Replace `USER` with your PythonAnywhere username.

1. On your computer: `npm ci && npm run build`. Zip the `dist` folder.
2. In a PythonAnywhere Bash console:

       git clone -b release https://github.com/elsayedyoussef674-tech/portfolio.git
       cd portfolio
       mkvirtualenv portfolio --python=python3.13
       pip install -r backend/requirements.txt

3. Upload the zip in the Files tab to `/home/USER/portfolio`, then `unzip dist.zip`.
4. Create `backend/.env` (never commit it):

       SECRET_KEY=<output of: python -c "import secrets;print(secrets.token_urlsafe(50))">
       DEBUG=False
       ALLOWED_HOSTS=USER.pythonanywhere.com
       CORS_ALLOWED_ORIGINS=https://USER.pythonanywhere.com
       FRONTEND_URL=https://USER.pythonanywhere.com
       DB_ENGINE=django.db.backends.sqlite3
       DB_NAME=/home/USER/portfolio/backend/db.sqlite3
       SECURE_COOKIES=true
       TRUST_PROXY_PROTO=true
       CLIENT_IP_META_KEY=HTTP_X_REAL_IP
       EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
       EMAIL_HOST=smtp.gmail.com
       EMAIL_PORT=587
       EMAIL_HOST_USER=<your Gmail>
       EMAIL_HOST_PASSWORD=<Gmail app password>

5. Then:

       cd backend
       python manage.py migrate
       python manage.py createsuperuser
       python manage.py seed_portfolio     # once only
       python manage.py collectstatic --noinput

6. Web tab: add a web app, "Manual configuration", Python 3.13.
   - Virtualenv: `/home/USER/.virtualenvs/portfolio`
   - Source code: `/home/USER/portfolio/backend`
   - WSGI file, replace its content with:

         import sys
         sys.path.insert(0, "/home/USER/portfolio/backend")
         from django.core.wsgi import get_wsgi_application
         import os
         os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
         application = get_wsgi_application()

   - Static files:

     | URL | Directory |
     |---|---|
     | /static/ | /home/USER/portfolio/backend/staticfiles |
     | /media/ | /home/USER/portfolio/backend/media |
     | /assets/ | /home/USER/portfolio/dist/assets |

   - Turn on "Force HTTPS", then Reload.

The dashboard is at `/admin`. Django's own admin is at `/admin/`.

## Updating
`git pull`, `pip install -r backend/requirements.txt`, `python manage.py migrate`,
upload a new `dist`, then Reload. Back up `backend/db.sqlite3` and `backend/media` first.
Free web apps must be extended from the Web tab every month.
