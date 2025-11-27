"""
OG Image Generation Router
Endpoints for generating and managing Open Graph images
"""

import os
import tempfile

from app.config import settings
from app.middleware.auth import get_current_user
from app.models.og_images import OGImageRequest, OGImageResponse, TemplateInfo
from app.services.cloudinary_og import get_og_service
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

router = APIRouter()


@router.post("/generate", response_model=OGImageResponse)
async def generate_og_image(request: OGImageRequest):
    """
    Generate OG image URL with dynamic overlays

    Creates a Cloudinary transformation URL with:
    - Post title overlay
    - Author name and avatar
    - Category badge
    - Brand logo

    Args:
        request: OG image generation parameters

    Returns:
        OGImageResponse: Generated image URLs and metadata

    Raises:
        HTTPException: 500 if Cloudinary not configured or generation fails

    Example:
        POST /api/og-images/generate
        {
            "title": "Complete Guide to React Hooks",
            "author_name": "John Doe",
            "author_avatar": "https://example.com/avatar.jpg",
            "category": "Technology",
            "template": "default"
        }
    """
    try:
        og_service = get_og_service(settings)

        # Generate OG image
        result = og_service.generate_og_image(
            title=request.title,
            featured_image_url=str(request.featured_image_url)
            if request.featured_image_url
            else None,
            base_template=settings.CLOUDINARY_BASE_TEMPLATE,
            author_name=request.author_name,
            author_avatar=str(
                request.author_avatar) if request.author_avatar else None,
            category=request.category,
            template=request.template,
        )

        # Validate and return response
        try:
            response = OGImageResponse(**result)
            print(f"Successfully generated OG image: {response.url}")
            return response
        except Exception as e:
            print(f"Error creating OGImageResponse: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Invalid response from OG service: {str(e)}",
            ) from e

    except ValueError as e:
        # Cloudinary not configured
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        ) from e
    except Exception as e:
        print(f"Error generating OG image: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate OG image: {str(e)}",
        ) from e


@router.get("/templates", response_model=list[TemplateInfo])
async def list_templates():
    """
    List available OG image templates

    Returns:
        list[TemplateInfo]: Available templates with thumbnails

    Raises:
        HTTPException: 500 if Cloudinary not configured

    Example Response:
        [
            {
                "name": "default",
                "display_name": "Default",
                "thumbnail_url": "https://res.cloudinary.com/...",
                "description": "Default OG template"
            }
        ]
    """
    try:
        og_service = get_og_service(settings)
        templates = og_service.list_templates()

        # Add default template if no templates found
        if not templates:
            templates = [
                {
                    "name": "default",
                    "display_name": "Default Template",
                    "thumbnail_url": f"https://res.cloudinary.com/{settings.CLOUDINARY_CLOUD_NAME}/image/upload/w_300,h_157,c_fill/{settings.CLOUDINARY_BASE_TEMPLATE}.jpg",
                    "description": "Default OG image template",
                }
            ]

        return [TemplateInfo(**t) for t in templates]

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        ) from e
    except Exception as e:
        print(f"Error listing templates: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list templates: {str(e)}",
        ) from e


@router.post("/upload-template")
async def upload_template(
    file: UploadFile = File(...),
    template_name: str = "custom-template",
    current_user=Depends(get_current_user),
):
    """
    Upload a custom OG template (Admin only)

    Uploads an image to Cloudinary to use as an OG template.
    Requires admin authentication.

    Args:
        file: Image file (JPG, PNG, WebP)
        template_name: Name for the template
        current_user: Authenticated admin user

    Returns:
        dict: Upload result with template info

    Raises:
        HTTPException: 403 if not admin
        HTTPException: 400 if invalid file
        HTTPException: 500 if upload fails

    Example:
        POST /api/og-images/upload-template
        Content-Type: multipart/form-data
        file: <image_file>
        template_name: "tech-template"
    """
    try:
        # Verify admin role
        from app.middleware.auth import get_supabase

        supabase = get_supabase()
        profile = (
            supabase.table("profiles")
            .select("role")
            .eq("id", current_user.user.id)
            .single()
            .execute()
        )

        if not profile.data or profile.data.get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can upload templates",
            )

        # Validate file type
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File must be an image (JPG, PNG, WebP)",
            )

        # Save to temporary file
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=os.path.splitext(file.filename)[1]
        ) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        try:
            # Upload to Cloudinary
            og_service = get_og_service(settings)
            public_id = og_service.upload_template(tmp_path, template_name)

            return {
                "success": True,
                "message": "Template uploaded successfully",
                "template": {
                    "name": template_name,
                    "public_id": public_id,
                    "url": f"https://res.cloudinary.com/{settings.CLOUDINARY_CLOUD_NAME}/image/upload/{public_id}.jpg",
                },
            }
        finally:
            # Clean up temp file
            os.unlink(tmp_path)

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error uploading template: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload template: {str(e)}",
        ) from e


@router.delete("/templates/{template_name}")
async def delete_template(template_name: str, current_user=Depends(get_current_user)):
    """
    Delete an OG template (Admin only)

    Args:
        template_name: Template name to delete
        current_user: Authenticated admin user

    Returns:
        dict: Success message

    Raises:
        HTTPException: 403 if not admin
        HTTPException: 404 if template not found
        HTTPException: 500 if deletion fails
    """
    try:
        # Verify admin role
        from app.middleware.auth import get_supabase

        supabase = get_supabase()
        profile = (
            supabase.table("profiles")
            .select("role")
            .eq("id", current_user.user.id)
            .single()
            .execute()
        )

        if not profile.data or profile.data.get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can delete templates",
            )

        # Delete template
        og_service = get_og_service(settings)
        success = og_service.delete_template(template_name)

        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Template not found"
            )

        return {
            "success": True,
            "message": f"Template '{template_name}' deleted successfully",
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting template: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete template: {str(e)}",
        ) from e
