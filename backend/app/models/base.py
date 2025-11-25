"""
Base models for API requests and responses
Provides consistent structure across all API endpoints
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Any
from datetime import datetime


class SuccessResponse(BaseModel):
    """Standard success response wrapper"""

    model_config = ConfigDict(from_attributes=True)

    success: bool = True
    message: str
    data: dict[str, Any] | None = None


class ErrorResponse(BaseModel):
    """Standard error response wrapper"""

    model_config = ConfigDict(from_attributes=True)

    success: bool = False
    error: str
    detail: str | None = None


class PaginationParams(BaseModel):
    """Standard pagination parameters"""

    model_config = ConfigDict(from_attributes=True)

    limit: int = Field(default=50, ge=1, le=100, description="Number of items per page")
    offset: int = Field(default=0, ge=0, description="Number of items to skip")


class DateRangeParams(BaseModel):
    """Date range filter parameters"""

    model_config = ConfigDict(from_attributes=True)

    date_from: datetime | None = Field(None, description="Start date (ISO format)")
    date_to: datetime | None = Field(None, description="End date (ISO format)")
