# English Localization and Review Notes

## Localization completed

- Translated Russian/Cyrillic navigation labels and page content in the frontend.
- Translated frontend validation messages, alerts, status labels, form labels, and action text.
- Translated backend API error messages and role-permission messages.
- Translated Russian code comments and docstrings found in the backend and frontend source.
- Translated deployment, CORS, database setup, administrator setup, troubleshooting, and role documentation.
- Replaced the frontend's former currency labels with PKR / Pakistani rupees.
- Updated the technical specification to describe the actual Next.js + Material UI implementation rather than an earlier Vite/Tailwind proposal.
- Added safe `backend/.env.example` and `frontend/.env.example` templates. No live secrets are included.
- Added an idempotent `backend/seed_demo_data.py` script with fictional customer, product, supplier, warehouse, inventory, lead, opportunity, sales-order, and purchase-order records.
- Added screenshot-folder guidance. Final verified application screenshots can be added after the user runs the seeded application.

A scan of source code and Markdown documentation found no remaining Cyrillic characters or former currency labels.

## Demo-data validation

The demo seeder was run against a temporary SQLite database with an administrator placeholder. First run inserted:

- 11 customers and 11 contacts
- 5 categories and 10 products
- 5 suppliers and 3 warehouses
- 30 inventory records
- 8 leads and 4 opportunities
- 5 sales orders and 4 purchase orders

A second run inserted zero duplicate records, confirming idempotent behavior. The seed script does not set a default admin password and does not delete or overwrite existing business records.

## Important items not changed in this localization and demo-data pass

1. **Frontend dependency security:** The package's Next.js 14 dependency line has known security advisories. The previously shared local `npm audit` result still reported high and critical vulnerabilities after a non-breaking fix. Do not treat the dependency audit as clean; complete a controlled framework/dependency upgrade and regression test before public deployment.
2. **Password recovery:** The current development `forgot-password` endpoint returns a temporary password in its API response. This is not appropriate for production. Replace it with a secure out-of-band reset flow (for example, a time-limited reset link delivered through email) before deploying publicly.
3. **Runtime verification:** Python syntax, source localization, database seeding on temporary SQLite, JSON parsing, and Next.js config syntax were checked in the packaging environment. A fresh full npm install and frontend production build were not performed inside this packaging environment. Run `npm install` and `npm run build` locally after extracting the ZIP.
4. **Application acceptance tests:** The demo dataset is inserted by running `python seed_demo_data.py` after creating an administrator. Confirm the Customers, Products, Inventory, Orders, Leads, and Reports screens in the local browser before treating the build as fully accepted.

## Environment setup

- Copy `backend/.env.example` to `backend/.env` and replace the placeholder with a newly generated private `SECRET_KEY`.
- Copy `frontend/.env.example` to `frontend/.env.local` if you need to override the default local API URL.
- Keep `.env` and `.env.local` files private. They are excluded by `.gitignore`.
