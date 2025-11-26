"""
Authentication endpoints for password reset and email verification
"""
from fastapi import APIRouter, HTTPException, status
from app.middleware.auth import get_supabase_admin
from app.services.email import send_password_reset_email
from app.models.auth import PasswordResetRequest, PasswordResetResponse

router = APIRouter()


@router.post("/forgot-password", response_model=PasswordResetResponse)
async def request_password_reset(request: PasswordResetRequest):
    """
    Request a password reset email
    
    Generates a password reset link and sends it via Gmail SMTP
    
    Args:
        request: Password reset request with email
    
    Returns:
        dict: Success message
        
    Raises:
        HTTPException: If email sending fails
    """
    try:
        admin_client = get_supabase_admin()
        
        # Check if user exists
        try:
            # List users with this email
            users_response = admin_client.auth.admin.list_users()
            user = next((u for u in users_response if u.email == request.email), None)
            
            if not user:
                # Don't reveal if user exists or not for security
                return {
                    "success": True,
                    "message": "If an account exists with this email, a password reset link has been sent."
                }
        except Exception as e:
            print(f"Error checking user: {e}")
            # Continue anyway for security
        
        # Generate password reset link
        try:
            from app.config import settings
            
            link_response = admin_client.auth.admin.generate_link({
                "type": "recovery",
                "email": request.email,
                "options": {
                    "redirect_to": f"{settings.FRONTEND_URL}/reset-password"
                }
            })
            
            reset_link = link_response.properties.action_link if hasattr(link_response, 'properties') else None
            
            if not reset_link:
                raise Exception("Failed to generate reset link")
            
            print(f"Generated password reset link for {request.email}")
            
        except Exception as link_error:
            print(f"Error generating reset link: {link_error}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate password reset link"
            )
        
        # Send password reset email via Gmail SMTP
        try:
            from app.config import settings
            
            if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
                # Get user's name if available
                user_name = None
                if user:
                    try:
                        from app.middleware.auth import get_supabase
                        supabase = get_supabase()
                        profile = supabase.table("profiles").select("full_name").eq("id", user.id).single().execute()
                        if profile.data:
                            user_name = profile.data.get("full_name")
                    except:
                        pass
                
                email_result = await send_password_reset_email(
                    to_email=request.email,
                    reset_link=reset_link,
                    user_name=user_name
                )
                
                print(f"Password reset email sent to {request.email}: {email_result}")
            else:
                print(f"SMTP not configured, password reset email not sent to {request.email}")
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Email service not configured"
                )
                
        except HTTPException:
            raise
        except Exception as email_error:
            print(f"Error sending password reset email: {email_error}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to send password reset email: {str(email_error)}"
            )
        
        return {
            "success": True,
            "message": "If an account exists with this email, a password reset link has been sent."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"Error in password reset request: {error_msg}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process password reset request: {error_msg}"
        )
