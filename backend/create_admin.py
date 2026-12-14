
"""
Create an administrator account.
Usage: python create_admin.py
"""

import sys
from pathlib import Path
from getpass import getpass

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.core.security import get_password_hash

# Create database tables if they do not already exist
Base.metadata.create_all(bind=engine)


def create_admin():
    """Create an administrator account."""
    db = SessionLocal()

    try:
        # Check whether an administrator already exists
        existing_admin = (
            db.query(User)
            .filter(User.role == UserRole.ADMIN)
            .first()
        )

        if existing_admin:
            print("\nAn administrator account already exists:")
            print(f"  Username: {existing_admin.username}")
            print(f"  Email: {existing_admin.email}")
            print(f"  Role: {existing_admin.role.value}")

            response = input(
                "\nWould you like to create another administrator? (y/n): "
            ).strip().lower()

            if response != "y":
                print("Operation cancelled.")
                return

        print("\n=== Administrator Account Creation ===")

        username = input("Username: ").strip()

        if not username:
            print("Error: Username cannot be empty.")
            return

        # Check whether the username already exists
        existing_user = (
            db.query(User)
            .filter(User.username == username)
            .first()
        )

        if existing_user:
            print(f"Error: Username '{username}' already exists.")
            return

        email = input("Email: ").strip()

        if not email:
            print("Error: Email cannot be empty.")
            return

        # Check whether the email already exists
        existing_email = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        if existing_email:
            print(f"Error: Email '{email}' is already registered.")
            return

        first_name = input("First Name: ").strip() or "Admin"
        last_name = input("Last Name: ").strip() or "User"

        password = getpass("Password (input is hidden): ").strip()

        if not password:
            print("Error: Password cannot be empty.")
            return

        if len(password) < 6:
            print("Error: Password must contain at least 6 characters.")
            return

        if len(password) > 72:
            print("Error: Password cannot exceed 72 characters.")
            return

        # Create the administrator account
        admin_user = User(
            username=username,
            email=email,
            password=get_password_hash(password),
            first_name=first_name,
            last_name=last_name,
            role=UserRole.ADMIN,
            is_active=True
        )

        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

        print("\nAdministrator account created successfully!")
        print(f"  ID: {admin_user.id}")
        print(f"  Username: {admin_user.username}")
        print(f"  Email: {admin_user.email}")
        print(f"  Role: {admin_user.role.value}")
        print("\nYou can now log in using your administrator credentials.")

    except Exception as error:
        db.rollback()
        print(f"Error creating administrator account: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
