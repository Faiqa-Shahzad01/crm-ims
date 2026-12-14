"""
Role-based access control utilities.
"""
from fastapi import Depends, HTTPException, status
from typing import List
from app.models.user import User, UserRole
from app.core.dependencies import get_current_user


def require_role(allowed_roles: List[UserRole]):
    """
    Dependency that checks the current user's role.

    Args:
        allowed_roles: List of roles allowed to access the resource.

    Returns:
        FastAPI dependency that validates the user's role.
    """
    async def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            role_names = ", ".join([role.value for role in allowed_roles])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {role_names}."
            )
        return current_user
    return role_checker


def require_admin():
    """Dependency that requires an administrator role."""
    return require_role([UserRole.ADMIN])


def require_manager_or_admin():
    """Dependency that requires a manager or administrator role."""
    return require_role([UserRole.ADMIN, UserRole.MANAGER])


def require_sales_or_above():
    """Dependency that requires the SALES, MANAGER, or ADMIN role."""
    return require_role([UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES])


def require_warehouse_or_above():
    """Dependency that requires the WAREHOUSE, MANAGER, or ADMIN role."""
    return require_role([UserRole.ADMIN, UserRole.MANAGER, UserRole.WAREHOUSE])


def require_not_viewer():
    """Dependency that prevents VIEWER users from performing write operations."""
    return require_role([UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES, UserRole.WAREHOUSE])


# Role groups for convenient reuse.
ADMIN_ONLY = [UserRole.ADMIN]
MANAGER_AND_ADMIN = [UserRole.ADMIN, UserRole.MANAGER]
SALES_AND_ABOVE = [UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES]
WAREHOUSE_AND_ABOVE = [UserRole.ADMIN, UserRole.MANAGER, UserRole.WAREHOUSE]
ALL_EXCEPT_VIEWER = [UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES, UserRole.WAREHOUSE]
ALL_ROLES = [UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES, UserRole.WAREHOUSE, UserRole.VIEWER]
