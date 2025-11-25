"""
Magic link email template
"""
from datetime import datetime
from .base import get_base_template, get_button_html, get_link_fallback


def get_magic_link_template(
    magic_link: str,
    app_name: str,
    user_email: str = None
) -> tuple[str, str]:
    """
    Generate magic link email template
    
    Args:
        magic_link: Magic link URL
        app_name: Application name
        user_email: Optional user email
    
    Returns:
        tuple: (html_content, text_content)
    """
    email_text = f" for {user_email}" if user_email else ""
    
    content = f"""
    <!-- Header -->
    <tr>
        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 40px 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                ✨ Your Magic Link
            </h1>
        </td>
    </tr>
    
    <!-- Content -->
    <tr>
        <td style="padding: 40px;">
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                Hello!
            </p>
            
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                Click the button below to sign in to your <strong>{app_name}</strong> account{email_text}:
            </p>
            
            <p style="margin: 0 0 30px; color: #666666; font-size: 14px; line-height: 1.6;">
                No password needed - just click and you're in!
            </p>
            
            {get_button_html(magic_link, "Sign In")}
            
            {get_link_fallback(magic_link)}
            
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
            
            <p style="margin: 0 0 10px; color: #999999; font-size: 12px; line-height: 1.6;">
                This magic link will expire in 1 hour for security reasons.
            </p>
            
            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                If you didn't request this link, you can safely ignore this email.
            </p>
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    
    text_content = f"""
Your Magic Link

Hello!

Click the link below to sign in to your {app_name} account{email_text}:
{magic_link}

No password needed - just click and you're in!

This magic link will expire in 1 hour for security reasons.

If you didn't request this link, you can safely ignore this email.

© {datetime.now().year} {app_name}. All rights reserved.
    """
    
    return html_content, text_content
