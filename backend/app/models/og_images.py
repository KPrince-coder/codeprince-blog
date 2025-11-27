"""
OG Image models for request/response validation
"""

from pydantic import BaseModel, Field, ConfigDict, HttpUrl


class OGImageRequest(BaseModel):
    """Request model for OG image generation"""

    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(
        max_length=60, description="Post title (max 60 chars for readability)"
    )
    featured_image_url: HttpUrl | None = Field(
        None, description="Post featured image URL (used as background)"
    )
    author_name: str | None = Field(None, max_length=50, description="Author name")
    author_avatar: HttpUrl | None = Field(None, description="Author avatar URL")
    template: str = Field(
        "default", description="Template name to use (fallback if no featured image)"
    )
    category: str | None = Field(None, max_length=20, description="Post category")


class OGImageResponse(BaseModel):
    """Response model for generated OG image"""

    url: str = Field(description="Full-size OG image URL (1200x630)")
    preview_url: str = Field(description="Smaller preview URL for editor")
    width: int = Field(1200, description="Image width in pixels")
    height: int = Field(630, description="Image height in pixels")
    format: str = Field("jpg", description="Image format")


class TemplateInfo(BaseModel):
    """Template information model"""

    name: str = Field(description="Template identifier")
    display_name: str = Field(description="Human-readable name")
    thumbnail_url: str = Field(description="Template preview thumbnail")
    description: str | None = Field(None, description="Template description")
