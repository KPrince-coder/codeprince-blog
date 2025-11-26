"""
Analytics API Router
Provides endpoints for analytics overview, post performance metrics, and data export
"""

from fastapi import APIRouter, Depends, HTTPException, status, Response
from datetime import datetime, timedelta
import csv
import json
import io
from app.middleware.auth import get_current_user, get_supabase
from app.models.analytics import (
    AnalyticsOverview,
    PostPerformance,
    ExportFormat,
    SortBy,
)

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


@router.get("/overview", response_model=AnalyticsOverview)
async def get_analytics_overview(
    date_from: str | None = None,
    date_to: str | None = None,
    current_user=Depends(get_current_user),
):
    """
    Get analytics overview with engagement metrics

    Provides comprehensive analytics including views, likes, shares,
    unique visitors, time metrics, and bounce rate for a given period

    Args:
        date_from: Start date (ISO format, defaults to 30 days ago)
        date_to: End date (ISO format, defaults to now)

    Requires: Admin or Editor role

    Returns:
        AnalyticsOverview: Comprehensive analytics data

    Raises:
        HTTPException: 403 if user lacks permissions
        HTTPException: 400 if date format is invalid
        HTTPException: 500 if database query fails

    NOTE: Some metrics (unique_visitors, avg_time_on_page, bounce_rate)
    are placeholders as we don't have analytics tracking yet
    """
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        # Check user role
        is_admin_or_editor = await verify_admin_or_editor(user_id)

        # Parse dates or use defaults
        try:
            if date_to:
                end_date = datetime.fromisoformat(date_to.replace("Z", "+00:00"))
            else:
                end_date = datetime.now()

            if date_from:
                start_date = datetime.fromisoformat(date_from.replace("Z", "+00:00"))
            else:
                start_date = end_date - timedelta(days=30)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid date format: {str(e)}",
            )

        # Get posts within date range
        # Admins/editors see all posts, authors see only their own
        posts_query = (
            supabase.table("posts")
            .select("id, view_count, created_at, author_id")
            .gte("created_at", start_date.isoformat())
            .lte("created_at", end_date.isoformat())
        )
        
        # Filter by author if not admin/editor
        if not is_admin_or_editor:
            posts_query = posts_query.eq("author_id", user_id)
        
        posts_result = posts_query.execute()
        posts_data = posts_result.data or []
        post_ids = [post["id"] for post in posts_data]

        # Calculate total views
        total_views = sum(post.get("view_count", 0) for post in posts_data)

        # Get engagement data (likes, shares, comments from post_engagement table)
        # Only for the posts the user has access to
        engagement_query = (
            supabase.table("post_engagement")
            .select("engagement_type, created_at, post_id")
            .gte("created_at", start_date.isoformat())
            .lte("created_at", end_date.isoformat())
        )
        
        # Filter by post IDs if author
        if not is_admin_or_editor and post_ids:
            engagement_query = engagement_query.in_("post_id", post_ids)
        
        engagement_result = engagement_query.execute()
        engagement_data = engagement_result.data or []

        # Count engagement types
        total_likes = sum(
            1 for e in engagement_data if e.get("engagement_type") == "like"
        )
        total_shares = sum(
            1 for e in engagement_data if e.get("engagement_type") == "share"
        )
        total_comments = sum(
            1 for e in engagement_data if e.get("engagement_type") == "comment"
        )

        # TODO: Implement proper analytics tracking for these metrics
        # For now, using placeholder values
        unique_visitors = max(1, total_views // 2)  # Rough estimate
        avg_time_on_page = 120.0  # Placeholder: 2 minutes
        bounce_rate = 45.0  # Placeholder: 45%

        return AnalyticsOverview(
            total_views=total_views,
            total_likes=total_likes,
            total_shares=total_shares,
            total_comments=total_comments,
            unique_visitors=unique_visitors,
            avg_time_on_page=avg_time_on_page,
            bounce_rate=bounce_rate,
            date_from=start_date,
            date_to=end_date,
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching analytics overview: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch analytics overview: {str(e)}",
        )


@router.get("/posts/performance", response_model=list[PostPerformance])
async def get_post_performance(
    limit: int = 10,
    sort_by: SortBy = SortBy.VIEWS,
    current_user=Depends(get_current_user),
):
    """
    Get top performing posts by selected metric

    Returns ranked list of posts based on engagement metrics

    Args:
        limit: Number of posts to return (default:10, max: 50)
        sort_by: Metric to sort by (views, likes, shares, comments)

    Requires: Admin or Editor role

    Returns:
        list[PostPerformance]: Ranked posts with performance data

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
        if limit < 1 or limit > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Limit must be between 1 and 50",
            )

        # Get all published posts with engagement counts
        # Admins/editors see all posts, authors see only their own
        posts_query = (
            supabase.table("posts")
            .select("id, title, slug, view_count, created_at, author_id")
            .eq("published", True)
        )
        
        # Filter by author if not admin/editor
        if not is_admin_or_editor:
            posts_query = posts_query.eq("author_id", user_id)
        
        posts_result = posts_query.execute()
        posts_data = posts_result.data or []

        # Get engagement data for each post
        performance_list = []
        for post in posts_data:
            post_id = post["id"]

            # Get engagement counts
            engagement_result = (
                supabase.table("post_engagement")
                .select("engagement_type")
                .eq("post_id", post_id)
                .execute()
            )

            engagement_data = engagement_result.data or []

            likes = sum(
                1 for e in engagement_data if e.get("engagement_type") == "like"
            )
            shares = sum(
                1 for e in engagement_data if e.get("engagement_type") == "share"
            )
            comments = sum(
                1 for e in engagement_data if e.get("engagement_type") == "comment"
            )

            performance_list.append(
                PostPerformance(
                    id=post_id,
                    title=post["title"],
                    slug=post["slug"],
                    views=post.get("view_count", 0),
                    likes=likes,
                    shares=shares,
                    comments=comments,
                    avg_read_time=None,  # TODO: Implement read time tracking
                    published_at=post.get("published_at") or post["created_at"],
                )
            )

        # Sort by selected metric
        sort_field = sort_by.value
        performance_list.sort(key=lambda x: getattr(x, sort_field), reverse=True)

        # Return top N
        return performance_list[:limit]

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching post performance: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch post performance: {str(e)}",
        )


@router.get("/export/{format}")
async def export_analytics(
    format: ExportFormat,
    date_from: str | None = None,
    date_to: str | None = None,
    current_user=Depends(get_current_user),
):
    """
    Export analytics data in specified format

    Generates downloadable file with comprehensive analytics data

    Args:
        format: Export format (csv, json, pdf)
        date_from: Start date for data (ISO format)
        date_to: End date for data (ISO format)

    Requires: Admin or Editor role

    Returns:
        Response: File download with appropriate content type

    Raises:
        HTTPException: 403 if user lacks permissions
        HTTPException: 400 if date format is invalid
        HTTPException: 500 if export generation fails

    NOTE: PDF export is not implemented yet
    """
    try:
        user_id = current_user.user.id

        # Verify permissions
        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can export analytics",
            )

        # Get analytics overview
        overview = await get_analytics_overview(date_from, date_to, current_user)

        # Get post performance
        top_posts = await get_post_performance(20, SortBy.VIEWS, current_user)

        # Generate export based on format
        if format == ExportFormat.JSON:
            data = {
                "overview": overview.model_dump(),
                "top_posts": [post.model_dump() for post in top_posts],
                "generated_at": datetime.now().isoformat(),
            }

            json_str = json.dumps(data, indent=2, default=str)

            return Response(
                content=json_str,
                media_type="application/json",
                headers={
                    "Content-Disposition": f"attachment; filename=analytics_{datetime.now().strftime('%Y%m%d')}.json"
                },
            )

        elif format == ExportFormat.CSV:
            # Create CSV in memory
            output = io.StringIO()
            writer = csv.writer(output)

            # Write overview section
            writer.writerow(["Analytics Overview"])
            writer.writerow(["Metric", "Value"])
            writer.writerow(["Total Views", overview.total_views])
            writer.writerow(["Total Likes", overview.total_likes])
            writer.writerow(["Total Shares", overview.total_shares])
            writer.writerow(["Total Comments", overview.total_comments])
            writer.writerow(["Unique Visitors", overview.unique_visitors])
            writer.writerow(["Avg Time on Page (s)", overview.avg_time_on_page])
            writer.writerow(["Bounce Rate (%)", overview.bounce_rate])
            writer.writerow([])

            # Write top posts section
            writer.writerow(["Top Performing Posts"])
            writer.writerow(
                ["Title", "Views", "Likes", "Shares", "Comments", "Published"]
            )

            for post in top_posts:
                writer.writerow(
                    [
                        post.title,
                        post.view_count,
                        post.likes,
                        post.shares,
                        post.comments,
                        post.published_at.strftime("%Y-%m-%d"),
                    ]
                )

            csv_content = output.getvalue()
            output.close()

            return Response(
                content=csv_content,
                media_type="text/csv",
                headers={
                    "Content-Disposition": f"attachment; filename=analytics_{datetime.now().strftime('%Y%m%d')}.csv"
                },
            )

        elif format == ExportFormat.PDF:
            # TODO: Implement PDF export using reportlab or similar
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail="PDF export is not yet implemented",
            )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error exporting analytics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to export analytics: {str(e)}",
        )
