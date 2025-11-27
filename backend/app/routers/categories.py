"""
Categories API Router
Endpoints for managing blog post categories with hierarchical support
"""

from fastapi import APIRouter, HTTPException, Depends, status
from app.middleware.auth import get_supabase, get_current_user
from app.models.posts import CategoryCreate, CategoryResponse
from app.models.base import SuccessResponse


router = APIRouter()


async def verify_admin_or_editor(user_id: str) -> bool:
    """Verify if user has admin or editor role"""
    supabase = get_supabase()
    result = supabase.table("profiles").select("role").eq("id", user_id).execute()
    return result.data and result.data[0].get("role") in ["admin", "editor"]


@router.get("/", response_model=list[CategoryResponse])
async def get_categories(include_subcategories: bool = True):
    """Get all categories with optional hierarchical structure"""
    try:
        supabase = get_supabase()
        result = (
            supabase.table("categories")
            .select("*")
            .order("display_order", desc=False)
            .execute()
        )
        categories = result.data or []

        if not include_subcategories:
            return categories

        # Build hierarchical structure
        category_map = {cat["id"]: {**cat, "children": []} for cat in categories}
        root_categories = []

        for cat in categories:
            if cat["parent_id"] is None:
                root_categories.append(category_map[cat["id"]])
            elif cat["parent_id"] in category_map:
                category_map[cat["parent_id"]]["children"].append(
                    category_map[cat["id"]]
                )

        return root_categories

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch categories: {str(e)}",
        )


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: str):
    """Get a single category by ID"""
    try:
        supabase = get_supabase()
        result = (
            supabase.table("categories")
            .select("*")
            .eq("id", category_id)
            .single()
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        return result.data

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch category: {str(e)}",
        )


@router.post("/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    category: CategoryCreate, current_user=Depends(get_current_user)
):
    """Create a new category (admin/editor only)"""
    try:
        user_id = current_user.user.id

        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can create categories",
            )

        if category.parent_id:
            supabase = get_supabase()
            parent = (
                supabase.table("categories")
                .select("id, parent_id")
                .eq("id", category.parent_id)
                .single()
                .execute()
            )

            if not parent.data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Parent category not found",
                )

            if parent.data.get("parent_id") is not None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Categories can only be nested 2 levels deep",
                )

        # Use admin client to bypass RLS (we already verified permissions above)
        from app.middleware.auth import get_supabase_admin
        supabase = get_supabase_admin()
        result = (
            supabase.table("categories")
            .insert(category.model_dump(exclude_none=True))
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create category",
            )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create category: {str(e)}",
        )


@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str, category: CategoryCreate, current_user=Depends(get_current_user)
):
    """Update a category (admin/editor only)"""
    try:
        user_id = current_user.user.id

        if not await verify_admin_or_editor(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can update categories",
            )

        # Use admin client to bypass RLS (we already verified permissions above)
        from app.middleware.auth import get_supabase_admin
        supabase = get_supabase_admin()
        existing = (
            supabase.table("categories")
            .select("id")
            .eq("id", category_id)
            .single()
            .execute()
        )

        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        result = (
            supabase.table("categories")
            .update(category.model_dump(exclude_none=True))
            .eq("id", category_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update category",
            )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update category: {str(e)}",
        )


@router.delete("/{category_id}", response_model=SuccessResponse)
async def delete_category(category_id: str, current_user=Depends(get_current_user)):
    """Delete a category (admin only)"""
    try:
        user_id = current_user.user.id
        supabase = get_supabase()

        profile = supabase.table("profiles").select("role").eq("id", user_id).execute()
        if not profile.data or profile.data[0].get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can delete categories",
            )

        # Use admin client to bypass RLS for checking subcategories and deleting
        from app.middleware.auth import get_supabase_admin
        supabase_admin = get_supabase_admin()
        
        subcategories = (
            supabase_admin.table("categories")
            .select("id", count="exact")
            .eq("parent_id", category_id)
            .execute()
        )

        if subcategories.count and subcategories.count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete category with subcategories",
            )

        result = supabase_admin.table("categories").delete().eq("id", category_id).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        return SuccessResponse(
            success=True,
            message="Category deleted successfully",
            data={"id": category_id},
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete category: {str(e)}",
        )
