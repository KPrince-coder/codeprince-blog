"""
Tags API Router
Endpoints for managing blog post tags
"""

from fastapi import APIRouter, HTTPException, Depends, status, Query
from app.middleware.auth import get_supabase, get_current_user
from app.models.posts import TagCreate, TagResponse
from app.models.base import SuccessResponse


router = APIRouter()


@router.get("/", response_model=list[TagResponse])
async def get_tags(
    search: str | None = Query(None, description="Search tags by name (autocomplete)"),
    limit: int = Query(50, ge=1, le=100, description="Number of tags to return"),
):
    """
    Get all tags with optional search

    Args:
        search: Search query for tag autocomplete
        limit: Maximum number of tags to return

    Returns:
        List of tag objects
    """
    try:
        supabase = get_supabase()

        query = (
            supabase.table("tags").select("*").order("name", desc=False).limit(limit)
        )

        if search:
            # Case-insensitive search
            query = query.ilike("name", f"%{search}%")

        result = query.execute()

        return result.data or []

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch tags: {str(e)}",
        )


@router.get("/popular", response_model=list[dict])
async def get_popular_tags(limit: int = Query(20, ge=1, le=50)):
    """
    Get popular tags sorted by usage count

    Returns:
        List of tags with usage count
    """
    try:
        supabase = get_supabase()

        # Get tags with post count
        result = supabase.rpc("get_popular_tags", {"tag_limit": limit}).execute()

        # If RPC doesn't exist, fallback to manual count
        if not result.data:
            # Fallback: Get all tags and manually count
            tags_result = supabase.table("tags").select("*").execute()
            tag_counts = []

            for tag in tags_result.data or []:
                count_result = (
                    supabase.table("post_tags")
                    .select("*", count="exact")
                    .eq("tag_id", tag["id"])
                    .execute()
                )
                tag_counts.append({**tag, "post_count": count_result.count or 0})

            # Sort by count and limit
            tag_counts.sort(key=lambda x: x["post_count"], reverse=True)
            return tag_counts[:limit]

        return result.data

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch popular tags: {str(e)}",
        )


@router.get("/{tag_id}", response_model=TagResponse)
async def get_tag(tag_id: str):
    """Get a single tag by ID"""
    try:
        supabase = get_supabase()

        result = supabase.table("tags").select("*").eq("id", tag_id).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tag not found",
            )

        return result.data

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch tag: {str(e)}",
        )


@router.post("/", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
async def create_tag(
    tag: TagCreate,
    current_user=Depends(get_current_user),
):
    """
    Create a new tag (authors and above can create)

    Args:
        tag: Tag data

    Returns:
        Created tag object
    """
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        # Verify user is at least an author
        profile = supabase.table("profiles").select("role").eq("id", user_id).execute()
        if not profile.data or profile.data[0].get("role") not in [
            "admin",
            "editor",
            "author",
        ]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only authors, editors, and administrators can create tags",
            )

        # Use admin client to bypass RLS (we already verified permissions above)
        from app.middleware.auth import get_supabase_admin
        supabase_admin = get_supabase_admin()
        
        # Check if tag with same slug already exists (only if slug provided)
        if tag.slug:
            existing = supabase_admin.table("tags").select("id").eq("slug", tag.slug).execute()
            if existing.data:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Tag with slug '{tag.slug}' already exists",
                )

        # Create tag
        result = supabase_admin.table("tags").insert(tag.model_dump(exclude_none=True)).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create tag",
            )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create tag: {str(e)}",
        )


@router.put("/{tag_id}", response_model=TagResponse)
async def update_tag(
    tag_id: str,
    tag: TagCreate,
    current_user=Depends(get_current_user),
):
    """Update a tag (admin only)"""
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        # Verify admin permission
        profile = supabase.table("profiles").select("role").eq("id", user_id).execute()
        if not profile.data or profile.data[0].get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can update tags",
            )

        # Use admin client to bypass RLS
        from app.middleware.auth import get_supabase_admin
        supabase_admin = get_supabase_admin()
        
        # Update tag
        result = (
            supabase_admin.table("tags").update(tag.model_dump(exclude_none=True)).eq("id", tag_id).execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tag not found",
            )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update tag: {str(e)}",
        )


@router.delete("/{tag_id}", response_model=SuccessResponse)
async def delete_tag(
    tag_id: str,
    current_user=Depends(get_current_user),
):
    """Delete a tag (admin only)"""
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        # Verify admin permission
        profile = supabase.table("profiles").select("role").eq("id", user_id).execute()
        if not profile.data or profile.data[0].get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can delete tags",
            )

        # Use admin client to bypass RLS
        from app.middleware.auth import get_supabase_admin
        supabase_admin = get_supabase_admin()
        
        # Delete tag (post_tags will be deleted automatically due to CASCADE)
        result = supabase_admin.table("tags").delete().eq("id", tag_id).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tag not found",
            )

        return SuccessResponse(
            success=True,
            message="Tag deleted successfully",
            data={"id": tag_id},
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete tag: {str(e)}",
        )
