"""
User management endpoints for admin operations
"""
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr, Field, field_validator, ConfigDict
from typing import Optional, List
from app.middleware.auth import get_supabase, get_supabase_admin, get_current_user
import secrets
import string

router = APIRouter()

# Valid roles
VALID_ROLES = ["admin", "editor", "author", "viewer"]


class UserInvite(BaseModel):
    """User invitation request model"""
    model_config = ConfigDict(str_strip_whitespace=True)
    
    email: EmailStr
    role: str = Field(default="author", pattern="^(admin|editor|author|viewer)$")
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    username: Optional[str] = Field(None, min_length=3, max_length=20, pattern="^[a-zA-Z0-9_]+$")

    @field_validator('role')
    @classmethod
    def validate_role(cls, v: str) -> str:
        if v not in VALID_ROLES:
            raise ValueError(f"Role must be one of: {', '.join(VALID_ROLES)}")
        return v


class UserRoleUpdate(BaseModel):
    """User role update request model"""
    model_config = ConfigDict(str_strip_whitespace=True)
    
    role: str = Field(pattern="^(admin|editor|author|viewer)$")

    @field_validator('role')
    @classmethod
    def validate_role(cls, v: str) -> str:
        if v not in VALID_ROLES:
            raise ValueError(f"Role must be one of: {', '.join(VALID_ROLES)}")
        return v


class UserResponse(BaseModel):
    """User response model"""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    email: str
    full_name: Optional[str] = None
    username: Optional[str] = None
    role: str
    created_at: str
    avatar_url: Optional[str] = None


def generate_temp_password(length: int = 16) -> str:
    """Generate a secure temporary password"""
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    return ''.join(secrets.choice(alphabet) for _ in range(length))


async def verify_admin(user_id: str) -> bool:
    """Verify if user is admin"""
    supabase = get_supabase()
    profile = supabase.table("profiles").select("role").eq("id", user_id).single().execute()
    return profile.data and profile.data.get("role") == "admin"


@router.post("/invite", response_model=dict)
async def invite_user(invite: UserInvite, current_user=Depends(get_current_user)):
    """
    Invite a new user (admin only)
    Creates a user account and sends invitation email via Supabase
    """
    try:
        user_id = current_user.user.id
        
        # Verify admin privileges
        if not await verify_admin(user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can invite users"
            )
        
        # Get admin client
        admin_client = get_supabase_admin()
        
        # Prepare user metadata
        user_metadata = {
            "full_name": invite.full_name or "",
            "role": invite.role
        }
        
        if invite.username:
            user_metadata["username"] = invite.username
        
        # Generate temporary password
        temp_password = generate_temp_password()
        
        # Create user with admin client
        auth_response = admin_client.auth.admin.create_user({
            "email": invite.email,
            "password": temp_password,
            "email_confirm": True,  # Auto-confirm email
            "user_metadata": user_metadata
        })
        
        if auth_response.user is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user account"
            )
        
        # Send password reset email so user can set their own password
        admin_client.auth.admin.generate_link({
            "type": "recovery",
            "email": invite.email,
        })
        
        return {
            "success": True,
            "message": f"User invited successfully. Password reset email sent to {invite.email}",
            "user": {
                "id": auth_response.user.id,
                "email": auth_response.user.email,
                "role": invite.role
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"Error inviting user: {error_msg}")
        
        # Handle specific errors
        if "already registered" in error_msg.lower() or "already exists" in error_msg.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A user with this email already exists"
            )
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to invite user: {error_msg}"
        )


@router.get("/", response_model=List[dict])
async def get_users(current_user=Depends(get_current_user)):
    """
    Get all users with their details (admin/editor only)
    """
    try:
        user_id = current_user.user.id
        supabase = get_supabase()
        
        # Check if current user is admin or editor
        profile = supabase.table("profiles").select("role").eq("id", user_id).single().execute()
        
        if not profile.data or profile.data.get("role") not in ["admin", "editor"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can view users"
            )
        
        # Get all users with their post counts
        result = supabase.table("profiles").select(
            "id, full_name, username, role, created_at, updated_at, avatar_url, posts(count)"
        ).order("created_at", desc=True).execute()
        
        # Get email addresses from auth.users using admin client
        admin_client = get_supabase_admin()
        users_with_emails = []
        
        for profile in result.data:
            # Get user email from auth
            try:
                auth_user = admin_client.auth.admin.get_user_by_id(profile["id"])
                profile["email"] = auth_user.user.email if auth_user.user else None
            except:
                profile["email"] = None
            
            users_with_emails.append(profile)
        
        return users_with_emails
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch users: {str(e)}"
        )


@router.patch("/{user_id}/role", response_model=dict)
async def update_user_role(
    user_id: str, 
    role_update: UserRoleUpdate, 
    current_user=Depends(get_current_user)
):
    """
    Update a user's role (admin only)
    """
    try:
        current_user_id = current_user.user.id
        
        # Verify admin privileges
        if not await verify_admin(current_user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can update user roles"
            )
        
        # Prevent self-demotion
        if user_id == current_user_id and role_update.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot change your own admin role"
            )
        
        supabase = get_supabase()
        
        # Update user role
        result = supabase.table("profiles").update(
            {"role": role_update.role}
        ).eq("id", user_id).execute()
        
        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return {
            "success": True,
            "message": f"User role updated to {role_update.role}",
            "user": result.data[0]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating user role: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user role: {str(e)}"
        )


@router.delete("/{user_id}", response_model=dict)
async def delete_user(user_id: str, current_user=Depends(get_current_user)):
    """
    Delete a user account (admin only)
    """
    try:
        current_user_id = current_user.user.id
        
        # Verify admin privileges
        if not await verify_admin(current_user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can delete users"
            )
        
        # Prevent self-deletion
        if user_id == current_user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot delete your own account"
            )
        
        # Delete user using admin client
        admin_client = get_supabase_admin()
        admin_client.auth.admin.delete_user(user_id)
        
        return {
            "success": True,
            "message": "User deleted successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete user: {str(e)}"
        )
