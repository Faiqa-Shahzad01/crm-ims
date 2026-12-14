# Creating an Administrator Account

## Method 1: Use the application script (recommended)

Run this from the backend directory:

```bash
python create_admin.py
```

The script prompts for:
- Username
- Email address
- First name
- Last name
- Password (6–72 characters)

Password input is hidden in the terminal while typing. This is expected behavior.

After successful creation, the script prints the account ID, username, email, and role. It does not print the password.

## Method 2: Use the API

User registration through the application creates a normal user account. The default role is `viewer`. Promoting a user to `admin` requires an existing administrator or direct, authorized database access. Do not expose database credentials or grant administrator privileges through an unauthenticated endpoint.

## Method 3: Run locally against a configured database

Set the `DATABASE_URL` environment variable to the intended database, activate the backend virtual environment, and run `python create_admin.py` from the backend directory.

## Verify the account

1. Open the frontend login page.
2. Enter the username or email address configured for the account.
3. Enter the password created by the script.
4. Confirm that the administrator-only Users section is available.

## Troubleshooting

- **Module not found:** Run the script from the `backend` directory with the backend dependencies installed.
- **Database connection error:** Verify `DATABASE_URL` and confirm that the database service is available.
- **User already exists:** Choose a different username/email, or use the password reset workflow for the existing administrator.

Keep administrator credentials private and store them in a secure password manager.

## Load sample data after creating the administrator

For a local portfolio/demo database, run the fictional sample-data seeder from the backend directory:

```bash
python seed_demo_data.py
```

It inserts sample customers, contacts, categories, products, suppliers, warehouses, inventory, leads, opportunities, sales orders, and purchase orders. It skips matching existing records and does not overwrite or delete existing data.
