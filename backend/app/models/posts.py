"""
Posts API models
Request and response schemas for posts endpoints
"""

from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from enum import Enum


class PostStatus(str, Enum):
    """Post status options"""

    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class BulkPublishRequest(BaseModel):
    """Request model for bulk publish/unpublish"""

    model_config = ConfigDict(str_strip_whitespace=True)

    post_ids: list[str] = Field(min_length=1, description="List of post IDs")
    publish: bool = Field(description="True to publish, False to unpublish")


class BulkDeleteRequest(BaseModel):
    """Request model for bulk delete"""

    model_config = ConfigDict(str_strip_whitespace=True)

    post_ids: list[str] = Field(min_length=1, description="List of post IDs to delete")


class PostFilterParams(BaseModel):
    """Query parameters for filtering posts"""

    model_config = ConfigDict(from_attributes=True)

    status: PostStatus | None = Field(None, description="Filter by status")
    author_id: str | None = Field(None, description="Filter by author ID")
    limit: int = Field(default=50, ge=1, le=100, description="Number of posts")
    offset: int = Field(default=0, ge=0, description="Number to skip")


class PostResponse(BaseModel):
    """Post response model"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    content: str | None = None
    excerpt: str | None = None
    status: str
    author_id: str
    author_name: str | None = None
    featured_image: str | None = None
    views: int = 0
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None = None
