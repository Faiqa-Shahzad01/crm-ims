# CRM-IMS Frontend

Next.js frontend application for the CRM-IMS system.

## Requirements

- Node.js 18.17 or newer (Node.js 20 LTS is recommended for local development)
- npm
- The CRM-IMS backend running locally or at a configured API URL

## Setup (Windows PowerShell)

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_URL` in `.env.local`. The local default is:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

The frontend is available at `http://localhost:3000` by default.

## Production build

```powershell
npm run build
npm run start
```

## Main Modules

- Dashboard
- Customer and contact management
- Product and category management
- Inventory and warehouse management
- Sales and purchase orders
- Leads and opportunities
- Supplier management
- User management and role-based access
- Reports
- Authentication and password management

## Currency and tile units

The frontend displays sample monetary amounts using `PKR` (Pakistani rupees). Tile product dimensions are stored in millimetres, and tile price/cost examples are expressed per square metre (`m²`). Quantity conversion is used in the relevant order workflows.

## Technology Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Material UI
- Zustand
- Axios
- React Hook Form
