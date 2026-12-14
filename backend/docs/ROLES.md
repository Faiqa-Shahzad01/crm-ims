# Roles and Permissions

## System Roles

CRM IMS defines five user roles:

### 1. ADMIN (Administrator)
**Description:** Full access to all system features.

**Permissions:**
- Manage users (create, edit, and delete).
- Reset other users' passwords.
- Full access to all modules:
  - Customers (CRUD)
  - Products (CRUD)
  - Warehouses (CRUD)
  - Inventory (CRUD)
  - Orders (CRUD)
  - Leads (CRUD)
  - Suppliers (CRUD)
  - Purchase Orders (CRUD)
- View all reports.
- Manage system settings.

**Typical use:** System administration, access management, data backups, auditing, and monitoring.

---

### 2. MANAGER
**Description:** Management access to business operations and reports.

**Permissions:**
- View and edit business data.
- Manage orders and order statuses.
- Manage customers.
- Manage leads and opportunities.
- View and edit inventory.
- Create and view reports.
- Cannot manage users or reset passwords.

**Typical use:** Sales management, sales-team oversight, performance analysis, and customer relationship management.

---

### 3. SALES
**Description:** Access to sales workflows and customer activities.

**Permissions:**
- Create and edit orders.
- View and edit customers.
- Create and edit leads.
- View products and prices.
- View warehouse stock (read-only).
- View orders.
- Cannot manage products, warehouses, inventory, suppliers, purchase orders, or users.

**Typical use:** Customer communication, order creation, lead management, and sales tracking.

---

### 4. WAREHOUSE
**Description:** Access to warehouse and inventory operations.

**Permissions:**
- Manage inventory (receive, issue, and adjust stock).
- View and edit warehouses.
- View products.
- Manage purchase orders, including receiving products.
- View orders for shipping.
- Update order statuses for shipping and delivery.
- Cannot manage customers, leads, sales orders, or users.

**Typical use:** Stock control, receiving supplier deliveries, shipping orders, and stocktaking.

---

### 5. VIEWER
**Description:** Read-only access to system data.

**Permissions:**
- View customers, products, warehouses, inventory, orders, leads, suppliers, and purchase orders.
- View reports.
- Cannot create, edit, or delete records.
- Cannot manage users.

**Typical use:** Data analysis, report review, performance monitoring, and read-only auditing.

---

## Current Implementation

### Role checks
Role-checking utilities are implemented in `app/core/permissions.py`. API endpoints use role-based dependencies. The intended behavior documented by this project is:

- VIEWER users can read data but cannot create, update, or delete records.
- Write operations are protected by role checks.
- Inactive users cannot sign in.

### Implemented endpoint access

#### Authentication
- `POST /api/auth/reset-password/{user_id}` — ADMIN only.

#### Customers
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER, SALES.

#### Products
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER.
- Image uploads — ADMIN, MANAGER.

#### Warehouses
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER, WAREHOUSE.

#### Inventory
- GET — all roles, including VIEWER.
- Adjust / update — ADMIN, MANAGER, WAREHOUSE.

#### Orders
- GET — all roles, including VIEWER.
- Create — ADMIN, MANAGER, SALES.
- Update status — ADMIN, MANAGER, SALES, WAREHOUSE (for shipping workflows).

#### Leads
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER, SALES.

#### Suppliers
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER, WAREHOUSE.

#### Purchase Orders
- GET — all roles, including VIEWER.
- POST / PUT / DELETE — ADMIN, MANAGER, WAREHOUSE.
- Receive stock — ADMIN, MANAGER, WAREHOUSE.

## Permission Matrix

| Feature | ADMIN | MANAGER | SALES | WAREHOUSE | VIEWER |
|---|---:|---:|---:|---:|---:|
| User management | ✅ | ❌ | ❌ | ❌ | ❌ |
| Password resets | ✅ | ❌ | ❌ | ❌ | ❌ |
| Customers (CRUD) | ✅ | ✅ | ✅ | ❌ | 👁️ |
| Products (CRUD) | ✅ | ✅ | ❌ | 👁️ | 👁️ |
| Warehouses (CRUD) | ✅ | ✅ | ❌ | ✅ | 👁️ |
| Inventory (CRUD) | ✅ | ✅ | ❌ | ✅ | 👁️ |
| Orders (CRUD) | ✅ | ✅ | ✅ | 👁️* | 👁️ |
| Leads (CRUD) | ✅ | ✅ | ✅ | ❌ | 👁️ |
| Suppliers (CRUD) | ✅ | ✅ | ❌ | ✅ | 👁️ |
| Purchase Orders | ✅ | ✅ | ❌ | ✅ | 👁️ |
| Reports | ✅ | ✅ | 👁️ | 👁️ | 👁️ |

**Legend:**
- ✅ Full access (create, read, update, and delete).
- 👁️ Read-only access.
- 👁️* Read access plus status updates for shipping workflows.
- ❌ No access.

## Notes

1. New users are assigned the `VIEWER` role by default.
2. Administrators can change users' roles.
3. Inactive users cannot sign in, regardless of their role.
4. More granular endpoint-level permissions may be introduced in future iterations.
