# CRM-IMS English Edition — Quick Start (Windows)

This package contains the original CRM-IMS source with English-language UI/messages/documentation and an optional fictional demo-data seeder.

## Before you start

Install Python 3.10+, Node.js (Node 20 LTS recommended), and Git (optional for local run). Open this folder in VS Code.

## 1. Backend setup

Open a terminal at the project root (`CRM-IMS-English`) and run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
cd .\backend
Copy-Item .env.example .env
$secret = python -c "import secrets; print(secrets.token_urlsafe(48))"
(Get-Content .env) -replace '^SECRET_KEY=.*$', "SECRET_KEY=$secret" | Set-Content -Encoding ASCII .env
python -m pip install -r requirements.txt
python create_admin.py
python seed_demo_data.py
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Create your own administrator account when prompted. Terminal password input is hidden by design. Save your password privately. The seed script then adds fictional demo records to the local SQLite database. It skips records that already exist and does not create a default password.

Keep this backend terminal running. API docs: <http://127.0.0.1:8000/docs>.

## 2. Frontend setup

Open a second VS Code terminal at the project root and run:

```powershell
cd .\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:3000> and sign in with the administrator credentials you created in the backend step.

## 3. Demo data included

Run `python seed_demo_data.py` from `backend/` after creating an admin. The first run on an empty database is designed to add:

- 11 fictional customers and 11 contacts
- 5 categories and 10 tile products
- 5 suppliers and 3 warehouses
- 30 inventory records
- 8 leads and 4 opportunities
- 5 sales orders and 4 purchase orders

The seed script is safe to run again. It skips existing sample records. All data is fictional; sample emails use `example.com` and phone numbers are placeholders.

## Important security and verification notes

- Never share or commit `backend/.env`, `frontend/.env.local`, local database files, passwords, or tokens.
- The included Next.js 14 dependency line has security advisories. Check `npm audit` and complete a controlled framework/dependency upgrade before any public deployment.
- The development forgot-password endpoint returns a temporary password in its API response. Replace it with an out-of-band, time-limited reset-link workflow before public deployment.
- The package's source/localization scan and Python syntax checks were completed during packaging. A fresh npm install and production frontend build must still be run on your machine after extraction.
- Real screenshots are not pre-filled. Capture the running application with demo data loaded; add approved screenshots to `screenshots/` before publishing.
