"""
Analytics API models
Request and response schemas for analytics endpoints
"""

from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from enum import Enum


class ExportFormat(str, Enum):
    """Supported export formats"""

    CSV = "csv"
    JSON = "json"
    PDF = "pdf"


class SortBy(str, Enum):
    """Sorting options for post performance"""

    VIEWS = "views"
    LIKES = "likes"
    SHARES = "shares"
    COMMENTS = "comments"


class AnalyticsOverview(BaseModel):
    """Analytics overview response model"""

    model_config = ConfigDict(from_attributes=True)

    total_views: int
    total_likes: int
    total_shares: int
    total_comments: int
    unique_visitors: int
    avg_time_on_page: float = Field(description="Average time in seconds")
    bounce_rate: float = Field(description="Bounce rate percentage")
    date_from: datetime
    date_to: datetime


class PostPerformance(BaseModel):
    """Individual post performance metrics"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    views: int
    likes: int
    shares: int
    comments: int
    avg_read_time: float | None = Field(
        None, description="Average read time in seconds"
    )
    published_at: datetime


class OverviewRequest(BaseModel):
    """Request parameters for analytics overview"""

    model_config = ConfigDict(from_attributes=True)

    date_from: datetime | None = Field(None, description="Start date (ISO format)")
    date_to: datetime | None = Field(None, description="End date (ISO format)")


class PostPerformanceRequest(BaseModel):
    """Request parameters for post performance"""

    model_config = ConfigDict(from_attributes=True)

    limit: int = Field(default=10, ge=1, le=50, description="Number of posts")
    sort_by: SortBy = Field(default=SortBy.VIEWS, description="Sort field")


class ExportRequest(BaseModel):
    """Request parameters for data export"""

    model_config = ConfigDict(from_attributes=True)

    format: ExportFormat = Field(description="Export format")
    date_from: datetime | None = Field(None, description="Start date for data")
    date_to: datetime | None = Field(None, description="End date for data")
