"""
Middleware package for FastAPI application.
Contains authentication, CORS, and other middleware configurations.
"""

from app.middleware.auth import get_current_user, get_supabase
from app.middleware.cors import setup_cors

__all__ = ["get_current_user", "get_supabase", "setup_cors"]
