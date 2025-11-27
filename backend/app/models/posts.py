"""
Posts API models
Request and response schemas for posts endpoints with enhanced SEO and metadata
"""

from pydantic import BaseModel, Field, ConfigDict, field_validator
from datetime import datetime
from enum import Enum


class PostStatus(str, Enum):
    """Post status options"""

    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class PostVisibility(str, Enum):
    """Post visibility options"""

    PUBLIC = "public"
    PRIVATE = "private"
    PASSWORD = "password"


class PostCreate(BaseModel):
    """Enhanced request model for creating/updating a post"""

    model_config = ConfigDict(str_strip_whitespace=True)

    # Core content
    title: str = Field(
        min_length=1,
        max_length=200,
        description="Post title (50-60 chars optimal for SEO)",
    )
    slug: str | None = Field(
        None, max_length=255, description="URL slug (auto-generated if not provided)"
    )
    content: str = Field(
        default="", description="Post content in markdown (can be empty for drafts)"
    )
    excerpt: str | None = Field(
        None,
        max_length=500,
        description="Manual excerpt (auto-generated if not provided)",
    )

    # SEO & Metadata
    meta_description: str | None = Field(
        None, max_length=200, description="Meta description (150-160 chars optimal)"
    )
    focus_keyword: str | None = Field(
        None, max_length=100, description="Primary SEO keyword"
    )

    # Media
    featured_image_url: str | None = Field(
        None, description="Featured image URL (external or Supabase)"
    )
    featured_image_path: str | None = Field(
        None, description="Supabase storage path for featured image"
    )
    featured_image_alt: str | None = Field(
        None, max_length=200, description="Alt text for featured image (SEO)"
    )

    # Open Graph & Social
    og_title: str | None = Field(
        None, max_length=70, description="Open Graph title (defaults to post title)"
    )
    og_description: str | None = Field(
        None, max_length=200, description="Open Graph description"
    )
    og_image_url: str | None = Field(
        None, description="Open Graph image (can be auto-generated)"
    )
    twitter_card_type: str = Field(
        default="summary_large_image", description="Twitter card type"
    )

    # Organization
    category_id: str | None = Field(None, description="Category UUID")
    tag_ids: list[str] = Field(default=[], description="List of tag UUIDs")
    canonical_url: str | None = Field(
        None, description="Canonical URL for duplicate content"
    )

    # Publishing
    published: bool = Field(default=False, description="Publish status")
    scheduled_at: datetime | None = Field(
        None, description="Scheduled publication date/time"
    )
    visibility: PostVisibility = Field(
        default=PostVisibility.PUBLIC, description="Post visibility"
    )
    password: str | None = Field(
        None, min_length=8, description="Password for password-protected posts"
    )

    # Engagement settings
    enable_comments: bool = Field(default=True, description="Enable comments")
    enable_toc: bool = Field(
        default=False, description="Enable table of contents for long posts"
    )

    @field_validator("password", mode="before")
    @classmethod
    def validate_password(cls, v, info):
        """Validate password is required if visibility is PASSWORD"""
        if info.data.get("visibility") == PostVisibility.PASSWORD and not v:
            raise ValueError(
                "Password is required when visibility is set to 'password'"
            )
        return v

    @field_validator("og_title", mode="before")
    @classmethod
    def default_og_title(cls, v, info):
        """Default OG title to post title if not provided"""
        return v or info.data.get("title", "")[:70]


class PostUpdate(BaseModel):
    """Enhanced request model for updating a post"""

    model_config = ConfigDict(str_strip_whitespace=True)

    # Core content
    title: str | None = Field(
        None, min_length=1, max_length=200, description="Post title"
    )
    slug: str | None = Field(None, max_length=255, description="URL slug")
    content: str | None = Field(None, description="Post content")
    excerpt: str | None = Field(None, max_length=500, description="Manual excerpt")

    # SEO & Metadata
    meta_description: str | None = Field(None, max_length=200)
    focus_keyword: str | None = Field(None, max_length=100)

    # Media
    featured_image_url: str | None = Field(None)
    featured_image_path: str | None = Field(None)
    featured_image_alt: str | None = Field(None, max_length=200)

    # Open Graph & Social
    og_title: str | None = Field(None, max_length=70)
    og_description: str | None = Field(None, max_length=200)
    og_image_url: str | None = Field(None)
    twitter_card_type: str | None = Field(None)

    # Organization
    category_id: str | None = Field(None)
    tag_ids: list[str] | None = Field(None)
    canonical_url: str | None = Field(None)

    # Publishing
    published: bool | None = Field(None)
    scheduled_at: datetime | None = Field(None)
    visibility: PostVisibility | None = Field(None)
    password: str | None = Field(None, min_length=8)

    # Engagement settings
    enable_comments: bool | None = Field(None)
    enable_toc: bool | None = Field(None)

    @field_validator("password", mode="before")
    @classmethod
    def validate_password(cls, v, info):
        """Validate password is required if visibility is PASSWORD"""
        if info.data.get("visibility") == PostVisibility.PASSWORD and not v:
            raise ValueError(
                "Password is required when visibility is set to 'password'"
            )
        return v


class CategoryCreate(BaseModel):
    """Request model for creating a category"""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100, description="Category name")
    slug: str | None = Field(
        None,
        max_length=100,
        description="URL-friendly slug (auto-generated from name if not provided)",
    )
    description: str | None = Field(None, description="Category description")
    parent_id: str | None = Field(
        None, description="Parent category UUID (for hierarchical categories)"
    )
    display_order: int = Field(
        default=0, ge=0, description="Display order (lower = first)"
    )


class CategoryResponse(BaseModel):
    """Response model for category"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    description: str | None = None
    parent_id: str | None = None
    display_order: int
    created_at: datetime
    updated_at: datetime | None = None
    # Nested subcategories (if needed)
    children: list["CategoryResponse"] | None = None


class TagCreate(BaseModel):
    """Request model for creating a tag"""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=50, description="Tag name")
    slug: str | None = Field(
        None,
        max_length=50,
        description="URL-friendly slug (auto-generated from name if not provided)",
    )


class TagResponse(BaseModel):
    """Response model for tag"""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    created_at: datetime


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
    category_id: str | None = Field(None, description="Filter by category")
    tag_id: str | None = Field(None, description="Filter by tag")
    visibility: PostVisibility | None = Field(None, description="Filter by visibility")
    author_id: str | None = Field(None, description="Filter by author ID")
    limit: int = Field(default=50, ge=1, le=100, description="Number of posts")
    offset: int = Field(default=0, ge=0, description="Number to skip")


class PostResponse(BaseModel):
    """Enhanced post response model"""

    model_config = ConfigDict(from_attributes=True)

    # Core fields
    id: str
    title: str
    slug: str
    content: str | None = None
    excerpt: str | None = None
    author_id: str
    author_name: str | None = None

    # SEO
    meta_description: str | None = None
    focus_keyword: str | None = None
    seo_score: int | None = None
    readability_score: int | None = None

    # Media
    featured_image_url: str | None = None
    featured_image_path: str | None = None
    featured_image_alt: str | None = None

    # Open Graph
    og_title: str | None = None
    og_description: str | None = None
    og_image_url: str | None = None

    # Organization
    category_id: str | None = None
    category_name: str | None = None
    tags: list[TagResponse] | None = []

    # Publishing
    published: bool
    scheduled_at: datetime | None = None
    visibility: str = "public"

    # Engagement
    view_count: int = 0
    reading_time: int | None = None
    enable_comments: bool = True
    enable_toc: bool = False

    # Timestamps
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None = None


class SeoAnalysisResult(BaseModel):
    """SEO analysis result model"""

    model_config = ConfigDict(from_attributes=True)

    seo_score: int = Field(ge=0, le=100, description="Overall SEO score (0-100)")
    readability_score: int = Field(
        ge=0, le=100, description="Readability score (0-100)"
    )
    title_score: int = Field(ge=0, le=25, description="Title optimization score")
    meta_score: int = Field(ge=0, le=20, description="Meta description score")
    content_score: int = Field(ge=0, le=30, description="Content quality score")
    media_score: int = Field(ge=0, le=15, description="Media optimization score")
    organization_score: int = Field(
        ge=0, le=10, description="Organization score (categories/tags)"
    )
    suggestions: list[str] = Field(
        default=[], description="List of SEO improvement suggestions"
    )
