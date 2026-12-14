# Configure `DATABASE_URL` in Railway

## Problem

If backend logs show a SQLite URL such as:
```text
sqlite:///./crm_ims.db
```
then the backend is using its local development database instead of PostgreSQL.

## Solution: Set the PostgreSQL connection URL

1. Open the PostgreSQL service in Railway.
2. Open **Variables** or **Connect** and copy the database connection URL.
3. Open the backend web service (not the PostgreSQL service).
4. Open **Variables** and create a variable named `DATABASE_URL`.
5. Paste the PostgreSQL connection URL as its value and save.
6. Allow Railway to redeploy or restart the backend service.

Alternatively, use a Railway service reference to the PostgreSQL service's `DATABASE_URL` variable if that option is available in your project.

## Verify the configuration

Check the backend logs. The effective database URL should use PostgreSQL, and the application should report successful table initialization.

Do not share logs containing credentials. Redact the username, password, host, and database name before sharing diagnostic output.

## If the connection still fails

- Confirm the URL begins with `postgresql://` or `postgresql+psycopg2://`.
- Confirm the PostgreSQL service is running.
- Confirm `DATABASE_URL` is set on the backend web service.
- Redeploy the backend after changing variables.
