"""
Models package initialization
Exports all API models for easy importing
"""

from app.models.base import (
    SuccessResponse,
    ErrorResponse,
    PaginationParams,
    DateRangeParams,
)
from app.models.dashboard import (
    DashboardStats,
    RecentPost,
    ActivityLog,
    RecentPostsRequest,
    ActivityRequest,
)
from app.models.analytics import (
    AnalyticsOverview,
    PostPerformance,
    OverviewRequest,
    PostPerformanceRequest,
    ExportRequest,
    ExportFormat,
    SortBy,
)
from app.models.posts import (
    BulkPublishRequest,
    BulkDeleteRequest,
    PostFilterParams,
    PostResponse,
    PostStatus,
)
from app.models.auth import (
    PasswordResetRequest,
    PasswordResetResponse,
)

__all__ = [
    # Base models
    "SuccessResponse",
    "ErrorResponse",
    "PaginationParams",
    "DateRangeParams",
    # Dashboard models
    "DashboardStats",
    "RecentPost",
    "ActivityLog",
    "RecentPostsRequest",
    "ActivityRequest",
    # Analytics models
    "AnalyticsOverview",
    "PostPerformance",
    "OverviewRequest",
    "PostPerformanceRequest",
    "ExportRequest",
    "ExportFormat",
    "SortBy",
    # Posts models
    "BulkPublishRequest",
    "BulkDeleteRequest",
    "PostFilterParams",
    "PostResponse",
    "PostStatus",
    # Auth models
    "PasswordResetRequest",
    "PasswordResetResponse",
]
