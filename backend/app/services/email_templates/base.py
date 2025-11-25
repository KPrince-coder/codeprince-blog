"""
Base email template with common styling
"""
from datetime import datetime


def get_base_template(content: str, app_name: str) -> str:
    """
    Wrap email content in base template with consistent styling
    
    Args:
        content: HTML content to wrap
        app_name: Application name
    
    Returns:
        str: Complete HTML email
    """
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>{app_name}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
            <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                        {content}
                        
                        <!-- Footer -->
                        <tr>
                            <td style="background-color: #f8f9fa; padding: 30px 40px; text-align: center; border-top: 1px solid #eeeeee;">
                                <p style="margin: 0; color: #999999; font-size: 12px;">
                                    © {datetime.now().year} {app_name}. All rights reserved.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """


def get_button_html(link: str, text: str) -> str:
    """Generate a styled button for emails"""
    return f"""
    <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <a href="{link}" 
                   style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);">
                    {text}
                </a>
            </td>
        </tr>
    </table>
    """


def get_link_fallback(link: str) -> str:
    """Generate fallback link text"""
    return f"""
    <p style="margin: 30px 0 0; color: #999999; font-size: 13px; line-height: 1.6;">
        Or copy and paste this link into your browser:<br>
        <a href="{link}" style="color: #667eea; word-break: break-all;">{link}</a>
    </p>
    """
