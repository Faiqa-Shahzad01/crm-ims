# API Documentation

## Base URL

The FastAPI backend runs at `http://localhost:8000`. API routes are mounted under `/api`.

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health check: `http://localhost:8000/health`

Most business endpoints require authentication. Include the JWT access token in the request header:

```http
Authorization: Bearer <access-token>
```

## Router groups

| Prefix | Module |
|---|---|
| `/api/auth` | Registration, login, current user, password change and development password recovery |
| `/api/customers` | Customer records and customer details |
| `/api/products` | Product catalogue, categories, and product details |
| `/api/inventory` | Stock balances and inventory adjustments |
| `/api/orders` | Sales orders and order line items |
| `/api/leads` | Leads and opportunities |
| `/api/upload` | Product image uploads |
| `/api/warehouses` | Warehouse records |
| `/api/suppliers` | Supplier records |
| `/api/purchase-orders` | Purchase orders and receiving workflows |
| `/api/users` | User administration |

## Common operations

Most CRUD routers provide the following patterns where applicable:

- `GET /resource` — list records (usually supports pagination and search filters)
- `GET /resource/{id}` — retrieve one record
- `POST /resource` — create a record
- `PUT /resource/{id}` — update a record
- `DELETE /resource/{id}` — delete a record, subject to business constraints and role permissions

Purchase-order and inventory routers also expose workflow-specific operations. Use Swagger UI for the exact request schemas, response schemas, query parameters, and status codes for each endpoint.

## Authentication notes

- Login uses the OAuth2 password form expected by the backend.
- The access token is sent as a Bearer token.
- User roles are `admin`, `manager`, `sales`, `warehouse`, and `viewer`.
- A `401 Unauthorized` response usually indicates a missing, expired, or invalid access token, or incorrect login credentials.
- A `403 Forbidden` response indicates that the authenticated user's role does not have permission for the requested operation.

## Development-only security warning

The current forgot-password endpoint returns a generated temporary password in its API response. This behavior is for local development only. Replace it with a time-limited reset link delivered through a verified out-of-band channel before exposing the API publicly.
