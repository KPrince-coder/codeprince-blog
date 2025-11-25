"""
Email confirmation template
"""
from datetime import datetime
from .base import get_base_template, get_button_html, get_link_fallback


def get_email_confirmation_template(
    confirmation_link: str,
    app_name: str,
    user_name: str = None
) -> tuple[str, str]:
    """
    Generate email confirmation template
    
    Args:
        confirmation_link: Email confirmation link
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
                📧 Confirm Your Email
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
                Thank you for signing up for <strong>{app_name}</strong>!
            </p>
            
            <p style="margin: 0 0 30px; color: #666666; font-size: 14px; line-height: 1.6;">
                Please confirm your email address by clicking the button below:
            </p>
            
            {get_button_html(confirmation_link, "Confirm Email")}
            
            {get_link_fallback(confirmation_link)}
            
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
            
            <p style="margin: 0 0 10px; color: #999999; font-size: 12px; line-height: 1.6;">
                This confirmation link will expire in 24 hours.
            </p>
            
            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                If you didn't create an account, you can safely ignore this email.
            </p>
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    
    text_content = f"""
Confirm Your Email

{greeting}

Thank you for signing up for {app_name}!

Please confirm your email address by clicking the link below:
{confirmation_link}

This confirmation link will expire in 24 hours.

If you didn't create an account, you can safely ignore this email.

© {datetime.now().year} {app_name}. All rights reserved.
    """
    
    return html_content, text_content
