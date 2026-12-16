# CRM-IMS — Customer Relationship & Inventory Management System

A web-based CRM and inventory management application for a tile and building-materials business. It combines customer management, sales, purchasing, leads, warehouses, and stock tracking with tile dimensions and square-metre support.

> **Demo environment:** The included seed script creates fictional sample records for local development. Do not use the sample data as real customer or supplier information.

## Features

- Customer and contact management
- Product catalogue with SKU, category, price, cost, image, and tile dimensions
- Tile dimensions stored in millimetres and product quantities stored in square metres (`sqm`)
- Inventory by warehouse, including reserved quantities and stock adjustment workflows
- Sales orders and purchase orders with line items and order statuses
- Supplier and warehouse management
- Leads and opportunities pipeline
- JWT authentication and role-based access control
- Five roles: `ADMIN`, `MANAGER`, `SALES`, `WAREHOUSE`, and `VIEWER`
- English-language interface, API messages, scripts, and guides
- Currency labels shown as **PKR** in the frontend

## Technology stack

### Backend

- Python 3.10+
- FastAPI and Uvicorn
- SQLAlchemy 2.x
- Pydantic Settings
- SQLite for local development; PostgreSQL support through `DATABASE_URL`
- JWT authentication and password hashing

### Frontend

- Next.js 14 (App Router)
- React 18 and TypeScript
- Material UI (MUI)
- Zustand and Axios

## Project structure

```text
CRM-IMS-English/
├── backend/
│   ├── app/
│   │   ├── core/          # Authentication, dependencies, and permissions
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routers/       # FastAPI endpoints
│   │   └── schemas/       # Pydantic schemas
│   ├── create_admin.py
│   ├── reset_admin_password.py
│   ├── seed_demo_data.py  # Idempotent demo-data seeder
│   └── requirements.txt
├── database/
│   ├── migrations/
│   └── seeds/
├── docs/
├── frontend/
│   ├── src/app/           # Next.js pages
│   ├── src/components/
│   ├── src/lib/
│   └── package.json
├── screenshots/           # Add verified application screenshots here
└── README.md
```

## Local setup (Windows PowerShell)

### 1. Requirements

Install:

- Python 3.10 or newer
- Node.js 20 LTS recommended (Node.js 18.17 or newer is required by this Next.js 14 application)
- Git (optional for local run; required for version control)

Open this project folder in VS Code. Open a terminal at the project root.

### 2. Create and activate the Python virtual environment

Run these commands from the project root:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Configure the backend

```powershell
cd .\backend
Copy-Item .env.example .env
```

Generate a private signing key:

```powershell
$secret = python -c "import secrets; print(secrets.token_urlsafe(48))"
(Get-Content .env) -replace '^SECRET_KEY=.*$', "SECRET_KEY=$secret" | Set-Content -Encoding ASCII .env
```

Install Python dependencies:

```powershell
python -m pip install -r requirements.txt
```

The default local database is SQLite at `backend/crm_ims.db`. The database is created automatically when the backend starts. Keep `.env` private and do not commit it.

### 4. Create your own administrator account

Run:

```powershell
python create_admin.py
```

The script prompts for a username, email, first name, last name, and password. Password input is intentionally hidden in the terminal. Choose and save your own password; the repository does not contain a default login password.

### 5. Add the included demo data

After creating the administrator, run:

```powershell
python seed_demo_data.py
```

The script adds fictional demo records if they do not already exist. It is safe to run again: existing records with the same identifiers are skipped, and existing records are not overwritten or deleted.

Expected first-run sample dataset:

| Record type | Sample count |
|---|---:|
| Customers | 11 |
| Contacts | 11 |
| Categories | 5 |
| Products | 10 |
| Suppliers | 5 |
| Warehouses | 3 |
| Inventory records | 30 |
| Leads | 8 |
| Opportunities | 4 |
| Sales orders | 5 |
| Purchase orders | 4 |

The sample product/order amounts are illustrative **PKR** values. Product prices and costs are intended as per-square-metre values for the tile catalogue. Inventory quantities are sample square-metre quantities.

### 6. Start the backend

Keep the terminal in the `backend` directory and run:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Open:

- API root: <http://127.0.0.1:8000/>
- Swagger UI: <http://127.0.0.1:8000/docs>
- ReDoc: <http://127.0.0.1:8000/redoc>

Leave this terminal running.

### 7. Configure and start the frontend

Open a **second VS Code terminal**. From the project root:

```powershell
cd .\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:3000> and sign in with the administrator username and password you created in Step 4.

## Demo-data behavior

- All customer, contact, supplier, and warehouse names are fictional.
- Email addresses use reserved `example.com` domains.
- Phone numbers are obvious placeholders and are not real contact numbers.
- The seeder does not create an administrator or set a default password.
- The seeder requires an existing administrator so that created-by and assigned-to fields can be linked safely.
- The seeder does not clear or replace your database.

## Screenshots

The following screenshots showcase the main features and workflows of CRM-IMS.

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)
![Dashboard Analytics](screenshots/dashboard-analytics.png)

### Customers
![Customers List](screenshots/customers-list.png)
![Create Customer](screenshots/create-customer.png)

### Products
![Products List](screenshots/products-list.png)
![Create Product](screenshots/create-product.png)

### Suppliers
![Suppliers List](screenshots/suppliers-list.png)
![Add Supplier](screenshots/add-suppliers.png)

### Warehouses
![Warehouses List](screenshots/warehouses-list.png)
![Create Warehouse](screenshots/create-warehouse.png)

### Inventory
![Inventory Management](screenshots/inventory.png)

### Purchase Orders
![Purchase Orders List](screenshots/purchase-orders-list.png)
![Create Purchase Order](screenshots/create-purchase-order.png)

### Sales Orders
![Sales Orders List](screenshots/orders-list.png)
![Create Sales Order](screenshots/create-new-order.png)

### Leads
![Leads](screenshots/leads.png)

### Reports
![Reports 1](screenshots/reports-1.png)
![Reports 2](screenshots/reports-2.png)
![Reports 3](screenshots/reports-3.png)
![Reports 4](screenshots/reports-4.png)
![Reports 5](screenshots/reports-5.png)

### Users
![Users](screenshots/users-list.png)

> Screenshots use fictional demo data. No real customer information or credentials should be included.

## Security and deployment notes

This package is intended for local development and portfolio review. Before deploying it publicly:

1. Run `npm audit` in `frontend` and resolve all high/critical advisories using a tested dependency-upgrade plan. The current Next.js 14 dependency line has known security advisories and is not presented as audit-clean.
2. Replace the development password-reset response with a secure, time-limited reset link delivered out-of-band. The current development endpoint returns a temporary password in its response and must not be exposed publicly as-is.
3. Configure a strong private `SECRET_KEY`, production database credentials, HTTPS, trusted CORS origins, and production upload storage.
4. Review authorization and business workflows with tests before using real data.

## Useful commands

```powershell
# From backend/
python -m py_compile .\seed_demo_data.py
python seed_demo_data.py

# From frontend/
npm run build
npm audit
```

## License and demo-data notice

Add a license file before publishing if you intend to grant reuse rights. Demo data is fictional and supplied only for testing and screenshots.
