"""
Dashboard API models
Request and response schemas for dashboard endpoints
"""

from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class DashboardStats(BaseModel):
    """Dashboard statistics response model"""

    model_config = ConfigDict(from_attributes=True)

    total_posts: int = Field(description="Total number of posts")
    published_posts: int = Field(description="Number of published posts")
    draft_posts: int = Field(description="Number of draft posts")
    total_users: int = Field(description="Total number of users")
    total_views: int = Field(description="Total post views")
    posts_this_month: int = Field(description="Posts created this month")
    users_this_month: int = Field(description="Users joined this month")


class RecentPost(BaseModel):
    """Recent post summary for dashboard"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    status: str
    author_name: str | None = None
    created_at: datetime
    views: int = 0


class ActivityLog(BaseModel):
    """Activity log entry for dashboard"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    user_name: str | None = None
    action: str = Field(description="Action performed (created, updated, deleted)")
    resource_type: str = Field(description="Type of resource (post, user, etc)")
    resource_id: str | None = None
    resource_name: str | None = None
    timestamp: datetime


class RecentPostsRequest(BaseModel):
    """Request parameters for recent posts"""

    model_config = ConfigDict(from_attributes=True)

    limit: int = Field(default=5, ge=1, le=20, description="Number of recent posts")


class ActivityRequest(BaseModel):
    """Request parameters for activity log"""

    model_config = ConfigDict(from_attributes=True)

    limit: int = Field(
        default=10, ge=1, le=50, description="Number of activity entries"
    )
