"""
Password reset email template
"""
from datetime import datetime
from .base import get_base_template, get_button_html, get_link_fallback


def get_password_reset_template(
    reset_link: str,
    app_name: str,
    user_name: str = None
) -> tuple[str, str]:
    """
    Generate password reset email template
    
    Args:
        reset_link: Password reset link
        app_name: Application name
        user_name: Optional user name
    
    Returns:
        tuple: (html_content, text_content)
    """
    greeting = f"Hi {user_name}," if user_name else "Hello,"
    
    content = f"""
    <!-- Header -->
    <tr>
        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 40px 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                🔐 Reset Your Password
            </h1>
        </td>
    </tr>
    
    <!-- Content -->
    <tr>
        <td style="padding: 40px;">
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                {greeting}
            </p>
            
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                We received a request to reset your password for your <strong>{app_name}</strong> account.
            </p>
            
            <p style="margin: 0 0 30px; color: #666666; font-size: 14px; line-height: 1.6;">
                Click the button below to create a new password:
            </p>
            
            {get_button_html(reset_link, "Reset Password")}
            
            {get_link_fallback(reset_link)}
            
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
            
            <p style="margin: 0 0 10px; color: #999999; font-size: 12px; line-height: 1.6;">
                This password reset link will expire in 1 hour for security reasons.
            </p>
            
            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
            </p>
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    
    text_content = f"""
Reset Your Password

{greeting}

We received a request to reset your password for your {app_name} account.

Click the link below to create a new password:
{reset_link}

This password reset link will expire in 1 hour for security reasons.

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

© {datetime.now().year} {app_name}. All rights reserved.
    """
    
    return html_content, text_content
