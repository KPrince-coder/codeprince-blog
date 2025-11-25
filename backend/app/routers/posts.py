from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional
from app.middleware.auth import get_supabase, get_current_user

router = APIRouter()


class PostCreate(BaseModel):
    title: str
    content: str
    published: bool = False
    image_url: Optional[str] = None


class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    published: Optional[bool] = None
    image_url: Optional[str] = None


@router.get("/")
async def get_posts(published: bool = True):
    try:
        supabase = get_supabase()
        query = supabase.table("posts").select("*, profiles(full_name, avatar_url)")

        if published:
            query = query.eq("published", True)

        result = query.execute()
        return result.data
    except Exception as e:
        print(f"Error fetching posts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch posts: {str(e)}"
        )


@router.get("/{post_id}")
async def get_post(post_id: int):
    supabase = get_supabase()
    result = (
        supabase.table("posts")
        .select("*, profiles(full_name, avatar_url)")
        .eq("id", post_id)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Post not found")
    return result.data


@router.post("/")
async def create_post(post: PostCreate, user=Depends(get_current_user)):
    supabase = get_supabase()
    user_id = user.user.id

    # Check if profile exists for this user, if not create it (handled by trigger usually, but good to be safe)
    # For now assuming trigger works.

    data = {
        "title": post.title,
        "content": post.content,
        "published": post.published,
        "image_url": post.image_url,
        "author_id": user_id,
    }

    result = supabase.table("posts").insert(data).execute()
    return result.data[0]


@router.put("/{post_id}")
async def update_post(post_id: int, post: PostUpdate, user=Depends(get_current_user)):
    supabase = get_supabase()
    user_id = user.user.id

    # Verify ownership
    existing = (
        supabase.table("posts").select("author_id").eq("id", post_id).single().execute()
    )
    if not existing.data:
        raise HTTPException(status_code=404, detail="Post not found")

    if existing.data["author_id"] != user_id:
        raise HTTPException(
            status_code=403, detail="Not authorized to update this post"
        )

    data = {k: v for k, v in post.dict().items() if v is not None}

    result = supabase.table("posts").update(data).eq("id", post_id).execute()
    return result.data[0]
