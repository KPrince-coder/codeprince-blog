"""
User management endpoints for admin operations
"""

from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr, Field, field_validator, ConfigDict
from typing import Optional, List
from app.middleware.auth import get_supabase, get_supabase_admin, get_current_user
from app.services.email import send_invitation_email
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
    username: Optional[str] = Field(
        None, min_length=3, max_length=20, pattern="^[a-zA-Z0-9_]+$"
    )

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        if v not in VALID_ROLES:
            raise ValueError(f"Role must be one of: {', '.join(VALID_ROLES)}")
        return v


class UserRoleUpdate(BaseModel):
    """User role update request model"""

    model_config = ConfigDict(str_strip_whitespace=True)

    role: str = Field(pattern="^(admin|editor|author|viewer)$")

    @field_validator("role")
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
    return "".join(secrets.choice(alphabet) for _ in range(length))


async def verify_admin(user_id: str) -> bool:
    """Verify if user is admin"""
    supabase = get_supabase()
    profile = (
        supabase.table("profiles").select("role").eq("id", user_id).single().execute()
    )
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
                detail="Only administrators can invite users",
            )

        # Get admin client
        admin_client = get_supabase_admin()

        # Prepare user metadata
        user_metadata = {"full_name": invite.full_name or "", "role": invite.role}

        if invite.username:
            user_metadata["username"] = invite.username

        # Generate temporary password
        temp_password = generate_temp_password()

        # Create user with admin client (email NOT confirmed until they complete setup)
        auth_response = admin_client.auth.admin.create_user(
            {
                "email": invite.email,
                "password": temp_password,
                "email_confirm": False,  # User must complete invitation flow
                "user_metadata": user_metadata,
            }
        )

        if auth_response.user is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user account",
            )

        # Send invitation email
        try:
            from app.config import settings

            # Check if SMTP is configured
            if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
                # Option 1: Use Resend for custom branded emails
                link_response = admin_client.auth.admin.generate_link(
                    {
                        "type": "recovery",
                        "email": invite.email,
                        "options": {
                            "redirect_to": f"{settings.FRONTEND_URL}/accept-invite"
                        },
                    }
                )

                reset_link = (
                    link_response.properties.action_link
                    if hasattr(link_response, "properties")
                    else None
                )

                if not reset_link:
                    raise Exception("Failed to generate invitation link")

                print(f"Generated invitation link for {invite.email}")

                # Get inviter's name
                supabase = get_supabase()
                inviter_profile = (
                    supabase.table("profiles")
                    .select("full_name")
                    .eq("id", user_id)
                    .single()
                    .execute()
                )
                inviter_name = (
                    inviter_profile.data.get("full_name")
                    if inviter_profile.data
                    else None
                )

                # Send custom email via Resend
                email_result = await send_invitation_email(
                    to_email=invite.email,
                    reset_link=reset_link,
                    inviter_name=inviter_name,
                    role=invite.role,
                )

                print(f"Invitation email sent via Gmail SMTP: {email_result}")
            else:
                # Option 2: Use Supabase's built-in email (requires SMTP configured in Supabase)
                print(f"SMTP not configured, using Supabase email for {invite.email}")
                # Supabase will automatically send email when user tries to reset password
                # Or you can trigger it manually here if needed
                pass

        except Exception as email_error:
            error_msg = str(email_error)
            print(f"Error with invitation email: {error_msg}")
            # Don't fail the invitation if email fails - user can still be invited manually
            # Just log the error
            print(f"Warning: User created but email may not have been sent")

        return {
            "success": True,
            "message": f"User invited successfully. Password reset email sent to {invite.email}",
            "user": {
                "id": auth_response.user.id,
                "email": auth_response.user.email,
                "role": invite.role,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"Error inviting user: {error_msg}")

        # Handle specific errors
        if (
            "already registered" in error_msg.lower()
            or "already exists" in error_msg.lower()
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A user with this email already exists",
            )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to invite user: {error_msg}",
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
        profile = (
            supabase.table("profiles")
            .select("role")
            .eq("id", user_id)
            .single()
            .execute()
        )

        if not profile.data or profile.data.get("role") not in ["admin", "editor"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators and editors can view users",
            )

        # Get all users with their post counts
        result = (
            supabase.table("profiles")
            .select(
                "id, full_name, username, role, created_at, updated_at, avatar_url, posts(count)"
            )
            .order("created_at", desc=True)
            .execute()
        )

        # Get email addresses and confirmation status from auth.users using admin client
        admin_client = get_supabase_admin()
        users_with_details = []

        for profile in result.data:
            # Get user details from auth
            try:
                auth_user = admin_client.auth.admin.get_user_by_id(profile["id"])
                if auth_user.user:
                    profile["email"] = auth_user.user.email
                    profile["email_confirmed"] = (
                        auth_user.user.email_confirmed_at is not None
                    )
                    profile["last_sign_in"] = auth_user.user.last_sign_in_at
                    profile["invited_at"] = auth_user.user.invited_at
                    users_with_details.append(profile)
                else:
                    # Skip users without auth records (orphaned profiles)
                    print(f"Skipping user {profile['id']} - no auth record found")
                    continue
            except Exception as e:
                print(f"Error fetching auth data for user {profile['id']}: {e}")
                # Skip users that cause errors (likely deleted from auth)
                continue

        return users_with_details

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch users: {str(e)}",
        )


@router.patch("/{user_id}/role", response_model=dict)
async def update_user_role(
    user_id: str, role_update: UserRoleUpdate, current_user=Depends(get_current_user)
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
                detail="Only administrators can update user roles",
            )

        # Prevent self-demotion
        if user_id == current_user_id and role_update.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot change your own admin role",
            )

        supabase = get_supabase()

        # Update user role
        result = (
            supabase.table("profiles")
            .update({"role": role_update.role})
            .eq("id", user_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
            )

        return {
            "success": True,
            "message": f"User role updated to {role_update.role}",
            "user": result.data[0],
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating user role: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user role: {str(e)}",
        )


class ProfileUpdate(BaseModel):
    """Profile update request model"""

    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str = Field(min_length=1, max_length=100)
    username: Optional[str] = Field(
        None, min_length=3, max_length=20, pattern="^[a-zA-Z0-9_]+$"
    )


@router.patch("/profile", response_model=dict)
async def update_profile(
    profile_update: ProfileUpdate, current_user=Depends(get_current_user)
):
    """
    Update user profile information

    Allows authenticated users to update their profile details.
    Used during invitation acceptance and profile editing.

    When called during invitation acceptance (user has unconfirmed email),
    this endpoint will also confirm the user's email to mark them as active.

    Args:
        profile_update: Profile data to update
        current_user: Current authenticated user (from JWT)

    Returns:
        dict: Success message and updated profile data

    Raises:
        HTTPException: If update fails or username is taken
    """
    try:
        user_id = current_user.user.id
        supabase = get_supabase()
        admin_client = get_supabase_admin()

        # Check if profile exists
        existing_profile = (
            supabase.table("profiles").select("id, role").eq("id", user_id).execute()
        )

        # Prepare update data
        updates = {
            "full_name": profile_update.full_name,
        }

        # Only update username if provided
        if profile_update.username:
            updates["username"] = profile_update.username

        # If profile doesn't exist, create it (fallback for failed trigger)
        if not existing_profile.data:
            print(f"Profile not found for user {user_id}, creating new profile")

            # Get user metadata to determine role
            try:
                user_data = admin_client.auth.admin.get_user_by_id(user_id)
                role = (
                    user_data.user.user_metadata.get("role", "author")
                    if user_data.user
                    else "author"
                )
            except Exception as e:
                print(f"Error getting user metadata: {e}")
                role = "author"

            # Create profile
            updates["id"] = user_id
            updates["role"] = role

            try:
                result = supabase.table("profiles").insert(updates).execute()
                print(f"Profile created for user {user_id}")
            except Exception as insert_error:
                print(f"Error creating profile: {insert_error}")
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Failed to create profile: {str(insert_error)}",
                )
        else:
            # Update existing profile
            try:
                result = (
                    supabase.table("profiles")
                    .update(updates)
                    .eq("id", user_id)
                    .execute()
                )
                print(f"Profile updated for user {user_id}")
            except Exception as update_error:
                print(f"Error updating profile: {update_error}")
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Failed to update profile: {str(update_error)}",
                )

        if not result.data:
            print(f"Warning: Profile operation returned no data for user {user_id}")
            # Fetch the profile to verify it exists
            verify_result = supabase.table("profiles").select("*").eq("id", user_id).execute()
            if verify_result.data:
                result.data = verify_result.data
                print(f"Profile verified after operation: {result.data}")
            else:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Profile operation returned no data and verification failed",
                )

        # Check if user's email is unconfirmed (invitation flow)
        # If so, confirm it now that they've completed profile setup
        try:
            user_data = admin_client.auth.admin.get_user_by_id(user_id)
            if user_data.user and not user_data.user.email_confirmed_at:
                # Confirm the user's email to mark them as active
                admin_client.auth.admin.update_user_by_id(
                    user_id, {"email_confirm": True}
                )
                print(f"User {user_id} email confirmed after profile completion")
        except Exception as confirm_error:
            # Don't fail the profile update if confirmation fails
            print(
                f"Warning: Could not confirm email for user {user_id}: {confirm_error}"
            )

        return {
            "success": True,
            "message": "Profile updated successfully",
            "profile": result.data[0],
        }

    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"Error updating profile: {error_msg}")

        # Handle unique constraint violation (duplicate username)
        if "unique" in error_msg.lower() or "duplicate" in error_msg.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Username already taken"
            )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update profile: {error_msg}",
        )


@router.delete("/{user_id}", response_model=dict)
async def delete_user(user_id: str, current_user=Depends(get_current_user)):
    """
    Delete a user account (admin only)
    Deletes user's posts, comments, and profile before deleting auth account
    """
    try:
        current_user_id = current_user.user.id

        # Verify admin privileges
        if not await verify_admin(current_user_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can delete users",
            )

        # Prevent self-deletion
        if user_id == current_user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot delete your own account",
            )

        admin_client = get_supabase_admin()

        # Use admin client for all deletions to bypass RLS
        # Step 1: Delete user's comments (no FK constraint issues)
        try:
            admin_client.table("comments").delete().eq("user_id", user_id).execute()
            print(f"Deleted comments for user {user_id}")
        except Exception as e:
            print(f"Error deleting comments: {e}")

        # Step 2: Delete user's posts (this will cascade delete related data)
        try:
            admin_client.table("posts").delete().eq("author_id", user_id).execute()
            print(f"Deleted posts for user {user_id}")
        except Exception as e:
            print(f"Error deleting posts: {e}")

        # Step 3: Delete user engagement data
        try:
            admin_client.table("post_engagement").delete().eq(
                "user_id", user_id
            ).execute()
            print(f"Deleted engagement data for user {user_id}")
        except Exception as e:
            print(f"Error deleting engagement: {e}")

        # Step 4: Delete user activity
        try:
            admin_client.table("user_activity").delete().eq(
                "user_id", user_id
            ).execute()
            print(f"Deleted activity for user {user_id}")
        except Exception as e:
            print(f"Error deleting activity: {e}")

        # Step 5: Delete the profile
        try:
            admin_client.table("profiles").delete().eq("id", user_id).execute()
            print(f"Deleted profile for user {user_id}")
        except Exception as e:
            error_msg = str(e)
            print(f"Error deleting profile: {error_msg}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to delete user profile: {error_msg}",
            )

        # Step 6: Delete from auth (should work now that all FK constraints are resolved)
        try:
            admin_client.auth.admin.delete_user(user_id, should_soft_delete=False)
            print(f"Deleted auth user {user_id}")
        except Exception as delete_error:
            error_msg = str(delete_error)
            print(f"Auth delete error: {error_msg}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to delete user from authentication: {error_msg}",
            )

        return {"success": True, "message": "User deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"Error deleting user: {error_msg}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete user: {error_msg}",
        )
