# Troubleshooting: PostgreSQL Tables Are Not Created

## Step 1: Review Railway logs

1. Open the Railway dashboard.
2. Select the backend service.
3. Open **Deployments**, select the latest deployment, and view its logs.
4. Look for database initialization messages and any exception details.

## Step 2: Verify environment variables

In the backend service's **Variables** section, confirm that `DATABASE_URL` is set to the PostgreSQL connection URL.

Example format (use your own value; do not publish it):
```text
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

Copy the URL from the PostgreSQL service and add it to the backend web service. Do not place it in a public file or commit it to Git.

## Step 3: Check database connectivity

Open the backend service shell and run:
```bash
python check_database.py
```

Use the output to confirm the connection and inspect the database table list. Redact credentials from any logs you share.

## Step 4: Initialize tables if necessary

From the backend service environment, run:
```bash
python init_postgresql.py
```

Only run initialization against the database you intend to use. Review the script before running it against any database containing important data.

## Common problems

### `DATABASE_URL` is missing

The application may fall back to SQLite. Set `DATABASE_URL` on the backend service and redeploy.

### Invalid database URL or connection refused

Confirm the URL format, database host, port, credentials, and PostgreSQL service status.

### `ModuleNotFoundError: No module named 'psycopg2'`

Confirm `psycopg2-binary` is listed in `backend/requirements.txt`, then rebuild the service.

### Tables exist but contain no data

Creating tables does not automatically populate business data. Create an administrator account with `python create_admin.py` and add demo records through the application or seed process.

### Backend module import errors

Verify the Railway root directory and start command. The backend application package is located inside `backend`.

## Quick verification

Run `python check_database.py` from the backend environment. Confirm that the connection succeeds and that the expected tables exist.
