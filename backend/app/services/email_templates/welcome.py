"""
Welcome email template
"""
from datetime import datetime
from .base import get_base_template, get_button_html


def get_welcome_template(
    user_name: str,
    app_name: str,
    dashboard_url: str = None
) -> tuple[str, str]:
    """
    Generate welcome email template
    
    Args:
        user_name: User's name
        app_name: Application name
        dashboard_url: Optional dashboard URL
    
    Returns:
        tuple: (html_content, text_content)
    """
    button_html = get_button_html(dashboard_url, "Go to Dashboard") if dashboard_url else ""
    
    content = f"""
    <!-- Header -->
    <tr>
        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 40px 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                Welcome to {app_name}! 🎉
            </h1>
        </td>
    </tr>
    
    <!-- Content -->
    <tr>
        <td style="padding: 40px;">
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                Hi {user_name},
            </p>
            
            <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                Thank you for joining <strong>{app_name}</strong>. We're excited to have you on board!
            </p>
            
            <p style="margin: 0 0 20px; color: #666666; font-size: 14px; line-height: 1.6;">
                You can now start creating and publishing amazing content. Here are some things you can do:
            </p>
            
            <ul style="margin: 0 0 30px; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.8;">
                <li>Create your first blog post</li>
                <li>Customize your profile</li>
                <li>Explore the dashboard</li>
                <li>Connect with other authors</li>
            </ul>
            
            {button_html}
            
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
            
            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                If you have any questions, feel free to reach out to our support team.
            </p>
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    
    dashboard_text = f"\n\nVisit your dashboard: {dashboard_url}" if dashboard_url else ""
    
    text_content = f"""
Welcome to {app_name}! 🎉

Hi {user_name},

Thank you for joining {app_name}. We're excited to have you on board!

You can now start creating and publishing amazing content. Here are some things you can do:

- Create your first blog post
- Customize your profile
- Explore the dashboard
- Connect with other authors{dashboard_text}

If you have any questions, feel free to reach out to our support team.

Best regards,
The {app_name} Team

© {datetime.now().year} {app_name}. All rights reserved.
    """
    
    return html_content, text_content
