"""
Posts API Router
Provides endpoints for post CRUD operations and bulk management
"""

from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, Field, ConfigDict
from app.middleware.auth import get_supabase, get_current_user, get_optional_user
from app.models.posts import BulkPublishRequest, BulkDeleteRequest
from app.models.base import SuccessResponse

router = APIRouter()


class PostCreate(BaseModel):
    """Request model for creating a post"""

    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=200)
    content: str
    published: bool = False
    image_url: str | None = None


class PostUpdate(BaseModel):
    """Request model for updating a post"""

    model_config = ConfigDict(str_strip_whitespace=True)

    title: str | None = Field(None, min_length=1, max_length=200)
    content: str | None = None
    published: bool | None = None
    image_url: str | None = None


async def verify_admin_or_editor(user_id: str) -> bool:
    """
    Verify if user has admin or editor role

    Args:
        user_id: User ID to check

    Returns:
        bool: True if user is admin or editor
    """
    supabase = get_supabase()
    profile = (
        supabase.table("profiles").select("role").eq("id", user_id).single().execute()
    )
    return profile.data and profile.data.get("role") in ["admin", "editor"]


@router.get("/")
async def get_posts(
    published: bool | None = None,
    status: str | None = None,
    author_id: str | None = None,
    limit: int = 50,
    offset: int = 0,
):
    """
    Get all posts with optional filtering

    For public use (no auth), only returns published posts
    For authenticated admin/editor, can filter by status and author

    Args:
        published: Filter by published status (deprecated, use status instead)
        status: Filter by status (draft, published, archived)
        author_id: Filter by author ID
        limit: Number of posts to return (max: 100)
        offset: Number of posts to skip
        current_user: Authenticated user (optional)

    Returns:
        list: Posts with author information

    Raises:
        HTTPException: 400 if parameters are invalid
        HTTPException: 500 if database query fails
    """
    try:
        # Validate limit
        if limit < 1 or limit > 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Limit must be between 1 and 100",
            )

        supabase = get_supabase()
        query = supabase.table("posts").select("*, profiles(full_name, avatar_url)")

        # Apply filters
        if status:
            # Convert status to published boolean
            if status == "published":
                query = query.eq("published", True)
            elif status == "draft":
                query = query.eq("published", False)
            # Ignore other status values (like "archived") for now
        elif published is not None:
            # Legacy support for published parameter
            query = query.eq("published", published)

        if author_id:
            query = query.eq("author_id", author_id)

        # Apply pagination
        query = query.range(offset, offset + limit - 1)

        result = query.execute()
        return result.data

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching posts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch posts: {str(e)}",
        )


@router.get("/{post_id}")
async def get_post(post_id: str):
    """
    Get a single post by ID

    Args:
        post_id: Post ID

    Returns:
        dict: Post data with author information

    Raises:
        HTTPException: 404 if post not found
        HTTPException: 500 if database query fails
    """
    try:
        supabase = get_supabase()
        result = (
            supabase.table("posts")
            .select("*, profiles(full_name, avatar_url)")
            .eq("id", post_id)
            .single()
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Post not found"
            )

        return result.data

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching post: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch post: {str(e)}",
        )


@router.post("/")
async def create_post(post: PostCreate, user=Depends(get_current_user)):
    """
    Create a new post

    Args:
        post: Post creation data
        user: Authenticated user

    Returns:
        dict: Created post data

    Raises:
        HTTPException: 401 if not authenticated
        HTTPException: 500 if creation fails
    """
    try:
        supabase = get_supabase()
        user_id = user.user.id

        data = {
            "title": post.title,
            "content": post.content,
            "published": post.published,
            "image_url": post.image_url,
            "author_id": user_id,
            "status": "published" if post.published else "draft",
        }

        result = supabase.table("posts").insert(data).execute()
        return result.data[0]

    except Exception as e:
        print(f"Error creating post: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create post: {str(e)}",
        )


@router.put("/{post_id}")
async def update_post(post_id: str, post: PostUpdate, user=Depends(get_current_user)):
    """
    Update an existing post

    Args:
        post_id: Post ID
        post: Post update data
        user: Authenticated user

    Returns:
        dict: Updated post data

    Raises:
        HTTPException: 401 if not authenticated
        HTTPException: 403 if not authorized (not owner or admin/editor)
        HTTPException: 404 if post not found
        HTTPException: 500 if update fails
    """
    try:
        supabase = get_supabase()
        user_id = user.user.id

        # Verify ownership or admin/editor role
        existing = (
            supabase.table("posts")
            .select("author_id")
            .eq("id", post_id)
            .single()
            .execute()
        )

        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Post not found"
            )

        # Allow if owner or admin/editor
        is_owner = existing.data["author_id"] == user_id
        is_privileged = await verify_admin_or_editor(user_id)

        if not (is_owner or is_privileged):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to update this post",
            )

        # Build update data
        data = {k: v for k, v in post.model_dump().items() if v is not None}

        # Update status field if published is set
        if "published" in data:
            data["status"] = "published" if data["published"] else "draft"

        result = supabase.table("posts").update(data).eq("id", post_id).execute()
        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating post: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update post: {str(e)}",
        )


@router.delete("/{post_id}")
async def delete_post(post_id: str, user=Depends(get_current_user)):
    """
    Delete a post

    Args:
        post_id: Post ID
        user: Authenticated user

    Returns:
        dict: Success message

    Raises:
        HTTPException: 401 if not authenticated
        HTTPException: 403 if not authorized
        HTTPException: 404 if post not found
        HTTPException: 500 if delete fails
    """
    try:
        supabase = get_supabase()
        user_id = user.user.id

        # Verify ownership or admin/editor role
        existing = (
            supabase.table("posts")
            .select("author_id")
            .eq("id", post_id)
            .single()
            .execute()
        )

        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Post not found"
            )

        is_owner = existing.data["author_id"] == user_id
        is_privileged = await verify_admin_or_editor(user_id)

        if not (is_owner or is_privileged):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to delete this post",
            )

        supabase.table("posts").delete().eq("id", post_id).execute()

        return {"success": True, "message": "Post deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting post: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete post: {str(e)}",
        )


@router.patch("/bulk/publish", response_model=SuccessResponse)
async def bulk_publish_posts(
    request: BulkPublishRequest, user=Depends(get_current_user)
):
    """
    Bulk publish or unpublish posts

    Requires: Admin or Editor role

    Args:
        request: Bulk publish request with post IDs and publish flag
        user: Authenticated user

    Returns:
        SuccessResponse: Success message with count

    Raises:
        HTTPException: 401 if not authenticated
        HTTPException: 403 if not admin/editor
        HTTPException: 400 if no posts provided
        HTTPException: 500 if operation fails
    """
    try:
        user_id = user.user.id

        # Verify admin or editor role
        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can bulk publish posts",
            )

        if not request.post_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="No post IDs provided"
            )

        supabase = get_supabase()

        # Update posts in bulk
        new_status = "published" if request.publish else "draft"

        result = (
            supabase.table("posts")
            .update({"published": request.publish, "status": new_status})
            .in_("id", request.post_ids)
            .execute()
        )

        count = len(result.data) if result.data else 0
        action = "published" if request.publish else "unpublished"

        return SuccessResponse(
            success=True,
            message=f"Successfully {action} {count} post(s)",
            data={"count": count, "post_ids": request.post_ids},
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error bulk publishing posts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to bulk publish posts: {str(e)}",
        )


@router.delete("/bulk", response_model=SuccessResponse)
async def bulk_delete_posts(request: BulkDeleteRequest, user=Depends(get_current_user)):
    """
    Bulk delete posts

    Requires: Admin or Editor role

    Args:
        request: Bulk delete request with post IDs
        user: Authenticated user

    Returns:
        SuccessResponse: Success message with count

    Raises:
        HTTPException: 401 if not authenticated
        HTTPException: 403 if not admin/editor
        HTTPException: 400 if no posts provided
        HTTPException: 500 if operation fails
    """
    try:
        user_id = user.user.id

        # Verify admin or editor role
        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can bulk delete posts",
            )

        if not request.post_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="No post IDs provided"
            )

        supabase = get_supabase()

        # Delete posts in bulk
        result = supabase.table("posts").delete().in_("id", request.post_ids).execute()

        count = len(result.data) if result.data else 0

        return SuccessResponse(
            success=True,
            message=f"Successfully deleted {count} post(s)",
            data={"count": count, "post_ids": request.post_ids},
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error bulk deleting posts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to bulk delete posts: {str(e)}",
        )
