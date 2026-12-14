# Backend Setup

This folder contains the FastAPI backend, SQLAlchemy models, API routers, administrator utilities, and demo-data seeder.

## Setup (Windows PowerShell)

Run from the repository root:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
cd .\backend
Copy-Item .env.example .env
$secret = python -c "import secrets; print(secrets.token_urlsafe(48))"
(Get-Content .env) -replace '^SECRET_KEY=.*$', "SECRET_KEY=$secret" | Set-Content -Encoding ASCII .env
python -m pip install -r requirements.txt
```

## First-time database setup

The backend creates SQLAlchemy tables automatically when the API starts. The default database is SQLite (`sqlite:///./crm_ims.db`) relative to this directory.

Create a private administrator account:

```powershell
python create_admin.py
```

Then add fictional demo records:

```powershell
python seed_demo_data.py
```

The seeder is idempotent. It inserts missing sample records and skips existing ones. It does not create a default administrator password, delete records, or overwrite existing business data.

## Run the API

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- API root: `http://127.0.0.1:8000/`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Reset an administrator password

```powershell
python reset_admin_password.py
```

The password is entered with hidden terminal input. Never share or commit the password or `.env` file.

## PostgreSQL

Set `DATABASE_URL` in `.env` to your PostgreSQL connection string and use the PostgreSQL driver listed in `requirements.txt`. Review `DATABASE_MIGRATION.md` and the deployment guides before migration.

## Security note

The current password recovery route is development-only; it returns a temporary password in its API response. Do not expose that route publicly until it is replaced with a secure, time-limited out-of-band reset workflow.
