"""
Middleware package for FastAPI application.
Contains authentication, CORS, logging, and other middleware configurations.
"""

from app.middleware.auth import get_current_user, get_optional_user, get_supabase, get_supabase_admin
from app.middleware.cors import setup_cors
from app.middleware.logging import setup_logging

__all__ = [
    "get_current_user",
    "get_optional_user",
    "get_supabase",
    "get_supabase_admin",
    "setup_cors",
    "setup_logging",
]
