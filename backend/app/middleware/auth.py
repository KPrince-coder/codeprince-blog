"""
Authentication middleware for FastAPI application.
Provides JWT token verification via Supabase Auth.
"""

from functools import lru_cache
from typing import Annotated

from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import Client, create_client

from app.config import settings

# HTTP Bearer security scheme
security = HTTPBearer(
    auto_error=False,  # Allow custom error handling
    description="JWT Bearer token from Supabase Auth",
)


@lru_cache(maxsize=1)
def get_supabase() -> Client:
    """
    Get Supabase client instance with anon key (cached).
    Uses LRU cache to avoid recreating client on every request.
    For public/authenticated user operations.
    """
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)


@lru_cache(maxsize=1)
def get_supabase_admin() -> Client:
    """
    Get Supabase admin client instance with service role key (cached).
    Uses LRU cache to avoid recreating client on every request.
    For admin operations like user management.
    """
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


def get_authed_supabase(access_token: str) -> Client:
    """
    Get Supabase client instance authenticated with user's JWT token.
    This allows operations to respect Row-Level Security (RLS) policies.

    Args:
        access_token: User's JWT access token from Supabase Auth

    Returns:
        Authenticated Supabase client instance
    """
    supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    # Set the auth header to include the user's token
    supabase.auth.set_session(access_token, access_token)
    return supabase


async def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Security(security)
    ] = None,
):
    """
    Verify JWT token and return current authenticated user with access token.

    Args:
        credentials: HTTP Bearer token credentials

    Returns:
        Tuple of (user response, access_token)

    Raises:
        HTTPException: 401 if token is invalid or missing
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    supabase = get_supabase()
    token = credentials.credentials

    try:
        # Verify token with Supabase
        response = supabase.auth.get_user(token)

        if not response or not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Return both the user response and the access token
        return {"user": response, "access_token": token}

    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Log unexpected errors (in production, use proper logging)
        print(f"Authentication error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_optional_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Security(security)
    ] = None,
):
    """
    Get current user if authenticated, otherwise return None.
    Useful for endpoints that support both authenticated and anonymous access.

    Args:
        credentials: HTTP Bearer token credentials (optional)

    Returns:
        User object or None
    """
    if not credentials:
        return None

    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None
