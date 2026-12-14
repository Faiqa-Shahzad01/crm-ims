# Database

The application uses SQLAlchemy models in `backend/app/models/`. SQLite is the default local database; PostgreSQL can be selected with `DATABASE_URL`.

## Local database

When the backend starts, SQLAlchemy creates any missing tables. The default SQLite file is `backend/crm_ims.db` when the server is launched from the `backend` folder.

## Demo data

Use the idempotent Python seeder rather than the legacy SQL sample file:

```powershell
cd backend
python seed_demo_data.py
```

Create an administrator first with `python create_admin.py`. The seeder then creates fictional customers, contacts, categories, tile products, suppliers, warehouses, inventory, leads, opportunities, sales orders, and purchase orders. It skips existing demo records and does not delete or overwrite application data.

## Migrations

The `migrations/` folder contains a reference SQL schema. For changes to an existing database, review the migration notes before applying scripts. Do not run a PostgreSQL-specific SQL migration directly against SQLite.
