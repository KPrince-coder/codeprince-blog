"""
Logging middleware for tracking requests and responses.
Useful for debugging and monitoring in production.
"""

import time
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware to log all incoming requests and their processing time.
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """
        Process request and log details.

        Args:
            request: Incoming HTTP request
            call_next: Next middleware or route handler

        Returns:
            HTTP response
        """
        # Generate request ID (in production, use UUID)
        request_id = f"{time.time()}"

        # Record start time
        start_time = time.time()

        # Log request details
        print(f"[{request_id}] {request.method} {request.url.path}")

        # Process request
        try:
            response = await call_next(request)

            # Calculate processing time
            process_time = time.time() - start_time

            # Add custom headers
            response.headers["X-Process-Time"] = str(process_time)
            response.headers["X-Request-ID"] = request_id

            # Log response
            print(
                f"[{request_id}] Status: {response.status_code} "
                f"Time: {process_time:.3f}s"
            )

            return response

        except Exception as e:
            # Log errors
            process_time = time.time() - start_time
            print(f"[{request_id}] ERROR: {str(e)} Time: {process_time:.3f}s")
            raise


def setup_logging(app) -> None:
    """
    Add request logging middleware to the application.

    Args:
        app: FastAPI application instance
    """
    app.add_middleware(RequestLoggingMiddleware)
