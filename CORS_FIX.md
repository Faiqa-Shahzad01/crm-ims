# Fixing CORS Errors

## Problem

A browser may block a frontend request when the frontend origin is not included in the backend CORS allowlist.

Example:
```text
Access to XMLHttpRequest from origin 'https://crm-ims.vercel.app' has been blocked by CORS policy.
```

## Solution

### Step 1: Add `CORS_ORIGINS` in Railway

1. Open the Railway dashboard.
2. Select the web service (not the PostgreSQL service).
3. Open **Variables**.
4. Select **New Variable**.
5. Set **Name** to `CORS_ORIGINS`.
6. Set **Value** to your frontend origin, for example:
   ```text
   https://crm-ims.vercel.app
   ```
   For multiple origins, separate the URLs with commas:
   ```text
   https://crm-ims.vercel.app,https://www.example.com
   ```
7. Save the variable.

### Step 2: Restart the service

Railway normally redeploys or restarts the service after an environment variable changes. Confirm that the new deployment is healthy.

### Step 3: Check the logs

The backend should report the configured CORS origins, for example:
```text
CORS Origins configured: ['https://crm-ims.vercel.app']
```

## Additional checks

- Use the complete origin, including `https://`.
- Do not add a trailing slash.
- Confirm that `CORS_ORIGINS` is defined on the web service.
- Separate multiple origins with commas.
- Confirm that the frontend API base URL includes the correct `/api` prefix expected by this backend.

After updating the origin list and restarting the service, retry the request from the frontend.
