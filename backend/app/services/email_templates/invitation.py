"""
Invitation email template
"""
from datetime import datetime
from .base import get_base_template, get_button_html, get_link_fallback


def get_invitation_template(
    reset_link: str,
    app_name: str,
    role: str = "author",
    inviter_name: str = None
) -> tuple[str, str]:
    """
    Generate invitation email template
    
    Args:
        reset_link: Password setup link
        app_name: Application name
        role: User role
        inviter_name: Name of person who sent invite
    
    Returns:
        tuple: (html_content, text_content)
    """
    role_display = role.capitalize()
    inviter_text = f" by {inviter_name}" if inviter_name else ""
    
    content = f"""
    <!-- Header -->
    <tr>
        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 40px 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                🎉 You're Invited!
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
                You've been invited{inviter_text} to join <strong>{app_name}</strong> as a <strong>{role_display}</strong>.
            </p>
            
            <p style="margin: 0 0 30px; color: #666666; font-size: 14px; line-height: 1.6;">
                Click the button below to set up your password and get started:
            </p>
            
            {get_button_html(reset_link, "Accept Invitation")}
            
            {get_link_fallback(reset_link)}
            
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
            
            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                This invitation link will expire in 24 hours. If you didn't expect this invitation, you can safely ignore this email.
            </p>
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    
    text_content = f"""
You're Invited!

Hello!

You've been invited{inviter_text} to join {app_name} as a {role_display}.

Click the link below to set up your password and get started:
{reset_link}

This invitation link will expire in 24 hours.

If you didn't expect this invitation, you can safely ignore this email.

© {datetime.now().year} {app_name}. All rights reserved.
    """
    
    return html_content, text_content
