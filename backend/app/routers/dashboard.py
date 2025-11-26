"""
Dashboard API Router
Provides endpoints for dashboard statistics, recent posts, and activity logs
"""

from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from app.middleware.auth import get_current_user, get_supabase
from app.models.dashboard import DashboardStats, RecentPost, ActivityLog

router = APIRouter()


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


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user=Depends(get_current_user)):
    """
    Get dashboard statistics summary

    Provides overview metrics including:
    - Total posts (all statuses)
    - Published and draft post counts
    - Total users registered
    - Total post views
    - Posts created this month
    - Users joined this month

    Requires: Admin or Editor role

    Returns:
        DashboardStats: Comprehensive statistics object

    Raises:
        HTTPException: 403 if user lacks permissions
        HTTPException: 500 if database query fails
    """
    try:
        user_id = current_user.user.id

        # Verify permissions
        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can view dashboard statistics",
            )

        supabase = get_supabase()

        # Get total posts count
        total_posts_result = (
            supabase.table("posts").select("id", count="exact").execute()
        )
        total_posts = total_posts_result.count or 0

        # Get published posts count
        published_result = (
            supabase.table("posts")
            .select("id", count="exact")
            .eq("published", True)
            .execute()
        )
        published_posts = published_result.count or 0

        # Get draft posts count
        draft_result = (
            supabase.table("posts")
            .select("id", count="exact")
            .eq("published", False)
            .execute()
        )
        draft_posts = draft_result.count or 0

        # Get total users
        users_result = supabase.table("profiles").select("id", count="exact").execute()
        total_users = users_result.count or 0

        # Get total views (sum of all post views)
        views_result = supabase.table("posts").select("view_count").execute()
        total_views = sum(post.get("view_count", 0) for post in (views_result.data or []))

        # Get posts created this month
        first_day_of_month = datetime.now().replace(
            day=1, hour=0, minute=0, second=0, microsecond=0
        )
        posts_this_month_result = (
            supabase.table("posts")
            .select("id", count="exact")
            .gte("created_at", first_day_of_month.isoformat())
            .execute()
        )
        posts_this_month = posts_this_month_result.count or 0

        # Get users joined this month
        users_this_month_result = (
            supabase.table("profiles")
            .select("id", count="exact")
            .gte("created_at", first_day_of_month.isoformat())
            .execute()
        )
        users_this_month = users_this_month_result.count or 0

        return DashboardStats(
            total_posts=total_posts,
            published_posts=published_posts,
            draft_posts=draft_posts,
            total_users=total_users,
            total_views=total_views,
            posts_this_month=posts_this_month,
            users_this_month=users_this_month,
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching dashboard stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch dashboard statistics: {str(e)}",
        )


@router.get("/recent-posts", response_model=list[RecentPost])
async def get_recent_posts(limit: int = 5, current_user=Depends(get_current_user)):
    """
    Get recent posts with author information

    Returns the most recently created posts with basic metadata
    and author details for quick dashboard overview

    Args:
        limit: Number of recent posts to return (default: 5, max: 20)

    Requires: Admin or Editor role

    Returns:
        list[RecentPost]: List of recent post summaries

    Raises:
        HTTPException: 403 if user lacks permissions
        HTTPException: 400 if limit is invalid
        HTTPException: 500 if database query fails
    """
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        # Check user role
        is_admin_or_editor = await verify_admin_or_editor(user_id)

        # Validate limit
        if limit < 1 or limit > 20:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Limit must be between 1 and 20",
            )

        # Get recent posts with author info
        # Admins/editors see all posts, authors see only their own
        query = (
            supabase.table("posts")
            .select(
                "id, title, slug, published, created_at, author_id, profiles!posts_author_id_fkey(full_name)"
            )
            .order("created_at", desc=True)
        )
        
        # Filter by author if not admin/editor
        if not is_admin_or_editor:
            query = query.eq("author_id", user_id)
        
        result = query.limit(limit).execute()

        # Transform data to match RecentPost model
        recent_posts = []
        for post in result.data or []:
            # Extract author name from nested profile data
            author_name = None
            if post.get("profiles"):
                author_name = post["profiles"].get("full_name")

            recent_posts.append(
                RecentPost(
                    id=post["id"],
                    title=post["title"],
                    slug=post["slug"],
                    status="published" if post.get("published") else "draft",
                    author_name=author_name,
                    created_at=post["created_at"],
                    views=post.get("view_count", 0),
                )
            )

        return recent_posts

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching recent posts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch recent posts: {str(e)}",
        )


@router.get("/activity", response_model=list[ActivityLog])
async def get_recent_activity(limit: int = 10, current_user=Depends(get_current_user)):
    """
    Get recent system activity log

    NOTE: This is a placeholder implementation as we don't have
    an activity_logs table yet. In production, this should query
    an actual audit log table with proper event tracking.

    For now, returns recent posts as activity placeholders

    Args:
        limit: Number of activity entries (default: 10, max: 50)

    Requires: Admin or Editor role

    Returns:
        list[ActivityLog]: List of recent activities

    Raises:
        HTTPException: 403 if user lacks permissions
        HTTPException: 400 if limit is invalid

    TODO: Implement proper activity logging system
    """
    try:
        user_id = current_user.user.id

        # Verify permissions
        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can view activity log",
            )

        # Validate limit
        if limit < 1 or limit > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Limit must be between 1 and 50",
            )

        supabase = get_supabase()

        # PLACEHOLDER: Get recent posts as activity
        # In production, this should query an activity_logs table
        result = (
            supabase.table("posts")
            .select(
                "id, title, created_at, updated_at, author_id, profiles!posts_author_id_fkey(full_name)"
            )
            .order("updated_at", desc=True)
            .limit(limit)
            .execute()
        )

        activity_log = []
        for post in result.data or []:
            author_name = None
            if post.get("profiles"):
                author_name = post["profiles"].get("full_name")

            # Determine action (created vs updated)
            created = datetime.fromisoformat(post["created_at"].replace("Z", "+00:00"))
            updated = datetime.fromisoformat(post["updated_at"].replace("Z", "+00:00"))
            action = (
                "created" if (updated - created).total_seconds() < 60 else "updated"
            )

            activity_log.append(
                ActivityLog(
                    id=post["id"],
                    user_id=post["author_id"],
                    user_name=author_name,
                    action=action,
                    resource_type="post",
                    resource_id=post["id"],
                    resource_name=post["title"],
                    timestamp=post["updated_at"],
                )
            )

        return activity_log

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching activity log: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch activity log: {str(e)}",
        )
