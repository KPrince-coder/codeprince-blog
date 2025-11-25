"""
CORS (Cross-Origin Resource Sharing) middleware configuration.
Handles cross-origin requests from the frontend application.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings


def setup_cors(app: FastAPI) -> None:
    """
    Configure CORS middleware for the FastAPI application.

    In production, replace with actual frontend domain(s).
    Consider using environment variables for allowed origins.

    Args:
        app: FastAPI application instance
    """
    # Development origins
    dev_origins = [
        "http://localhost:5173",  # Vite default
        "http://localhost:5174",  # Vite alternative port
        "http://localhost:3000",  # Create React App / Next.js
        "http://localhost:8080",  # Alternative frontend port
        "http://127.0.0.1:5173",  # Localhost alternative
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ]

    # Production origins (add your production domains here)
    prod_origins = [
        # "https://yourdomain.com",
        # "https://www.yourdomain.com",
    ]

    # Use appropriate origins based on environment
    allowed_origins = dev_origins if settings.DEBUG else prod_origins

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allow_headers=[
            "Content-Type",
            "Authorization",
            "Accept",
            "Origin",
            "X-Requested-With",
        ],
        expose_headers=["Content-Range", "X-Content-Range"],
        max_age=600,  # Cache preflight requests for 10 minutes
    )
