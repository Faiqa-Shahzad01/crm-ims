from getpass import getpass

from app.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash


db = SessionLocal()

try:
    email = input("Admin email: ").strip()

    admin = db.query(User).filter(
        User.email == email,
        User.role == UserRole.ADMIN
    ).first()

    if not admin:
        print("Error: Admin account not found.")
    else:
        password = getpass("Enter new password (input is hidden): ")
        confirm_password = getpass("Confirm new password (input is hidden): ")

        if not password:
            print("Error: Password cannot be empty.")
        elif len(password) < 6 or len(password) > 72:
            print("Error: Password must be 6 to 72 characters.")
        elif password != confirm_password:
            print("Error: Passwords do not match.")
        else:
            admin.password = get_password_hash(password)
            db.commit()
            print("Admin password updated successfully!")

except Exception as error:
    db.rollback()
    print(f"Error: {error}")

finally:
    db.close()