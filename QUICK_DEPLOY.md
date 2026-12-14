# Quick Deployment Guide (Railway + Vercel)

## 1. Configure Railway

1. Create a PostgreSQL database in your Railway project.
2. Copy the PostgreSQL connection URL and add it to the backend service as `DATABASE_URL`.
3. Generate a strong `SECRET_KEY`, for example:
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```
4. Add `SECRET_KEY` to the backend service variables.
5. Set `CORS_ORIGINS` to the deployed frontend origin, for example `https://your-frontend.vercel.app`.
6. Configure the backend service root directory as `backend` if required by your Railway build configuration.

Never commit production secrets or database URLs to source control.

## 2. Push the code

```bash
git add .
git commit -m "Prepare CRM IMS deployment"
git push origin main
```

## 3. Deploy the frontend

Import the repository into Vercel and set the project root directory to `frontend`. Configure `NEXT_PUBLIC_API_URL` to point to the deployed backend API base URL, including the `/api` prefix where required by the frontend API client.

## 4. Verify deployment

- Check Railway deployment logs for database connection and table initialization errors.
- Open the backend `/docs` endpoint to confirm the API is reachable.
- Open the frontend URL and test sign-in and the main modules.
- Confirm CORS allows the deployed frontend origin.

## 5. Create the administrator

Use Railway's shell for the backend service and run:
```bash
python create_admin.py
```

Run it in the backend service environment so it uses the configured production `DATABASE_URL`.

## Pre-deployment checklist

- [ ] PostgreSQL database is provisioned.
- [ ] `DATABASE_URL` is configured on the backend service.
- [ ] A strong `SECRET_KEY` is configured.
- [ ] `CORS_ORIGINS` matches the frontend origin.
- [ ] No `.env`, database files, or credentials are committed.
- [ ] Backend and frontend deployment roots are configured correctly.
- [ ] Login and core workflows have been smoke-tested.

## Troubleshooting

- **Missing `psycopg2`:** Confirm `psycopg2-binary` is included in backend requirements and rebuild.
- **Database connection errors:** Check the PostgreSQL service status and `DATABASE_URL` format.
- **Tables not created:** Review backend startup logs and run the documented database initialization script from the backend environment if needed.
- **Module import errors:** Check the backend service root directory and start command.
