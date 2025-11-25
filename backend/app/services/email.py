"""
Email service using Gmail SMTP
Handles all email sending functionality
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
from typing import Optional


async def send_invitation_email(
    to_email: str,
    reset_link: str,
    inviter_name: Optional[str] = None,
    role: str = "author"
) -> dict:
    """
    Send invitation email to a new user
    
    Args:
        to_email: Recipient email address
        reset_link: Password reset/setup link
        inviter_name: Name of the person who sent the invite
        role: User role (admin, editor, author, viewer)
    
    Returns:
        dict: Response from Resend API
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise Exception("SMTP credentials not configured")
    
    # Prepare email content
    role_display = role.capitalize()
    inviter_text = f" by {inviter_name}" if inviter_name else ""
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>You're Invited!</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
            <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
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
                                    You've been invited{inviter_text} to join <strong>{settings.APP_NAME}</strong> as a <strong>{role_display}</strong>.
                                </p>
                                
                                <p style="margin: 0 0 30px; color: #666666; font-size: 14px; line-height: 1.6;">
                                    Click the button below to set up your password and get started:
                                </p>
                                
                                <!-- CTA Button -->
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td align="center" style="padding: 20px 0;">
                                            <a href="{reset_link}" 
                                               style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);">
                                                Accept Invitation
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                                
                                <p style="margin: 30px 0 0; color: #999999; font-size: 13px; line-height: 1.6;">
                                    Or copy and paste this link into your browser:<br>
                                    <a href="{reset_link}" style="color: #667eea; word-break: break-all;">{reset_link}</a>
                                </p>
                                
                                <hr style="border: none; border-top: 1px solid #eeeeee; margin: 30px 0;">
                                
                                <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.6;">
                                    This invitation link will expire in 24 hours. If you didn't expect this invitation, you can safely ignore this email.
                                </p>
                            </td>
                        </tr>
                        
                        <!-- Footer -->
                        <tr>
                            <td style="background-color: #f8f9fa; padding: 30px 40px; text-align: center; border-top: 1px solid #eeeeee;">
                                <p style="margin: 0; color: #999999; font-size: 12px;">
                                    © 2025 {settings.APP_NAME}. All rights reserved.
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
    
    text_content = f"""
    You're Invited!
    
    Hello!
    
    You've been invited{inviter_text} to join {settings.APP_NAME} as a {role_display}.
    
    Click the link below to set up your password and get started:
    {reset_link}
    
    This invitation link will expire in 24 hours.
    
    If you didn't expect this invitation, you can safely ignore this email.
    
    © 2025 {settings.APP_NAME}. All rights reserved.
    """
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"You're invited to join {settings.APP_NAME}"
        msg['From'] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME}>"
        msg['To'] = to_email
        
        # Attach both plain text and HTML versions
        part1 = MIMEText(text_content, 'plain')
        part2 = MIMEText(html_content, 'html')
        msg.attach(part1)
        msg.attach(part2)
        
        # Send email via Gmail SMTP
        if settings.SMTP_PORT == 465:
            server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30)
        else:
            server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30)
        
        try:
            if settings.SMTP_PORT != 465:
                server.starttls()
            
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)
            
            print(f"Invitation email sent to {to_email}")
            
            return {
                "success": True,
                "message": "Invitation email sent successfully",
                "email_id": None
            }
        finally:
            server.quit()
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error sending invitation email: {error_msg}")
        raise Exception(f"Failed to send invitation email: {error_msg}")


async def send_welcome_email(to_email: str, user_name: str) -> dict:
    """
    Send welcome email to a newly registered user
    
    Args:
        to_email: Recipient email address
        user_name: User's name
    
    Returns:
        dict: Response from Resend API
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        return {"success": False, "message": "Email service not configured"}
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Welcome!</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #667eea;">Welcome to {settings.APP_NAME}! 🎉</h1>
            <p>Hi {user_name},</p>
            <p>Thank you for joining {settings.APP_NAME}. We're excited to have you on board!</p>
            <p>You can now start creating and publishing amazing content.</p>
            <p>If you have any questions, feel free to reach out to our support team.</p>
            <p>Best regards,<br>The {settings.APP_NAME} Team</p>
        </div>
    </body>
    </html>
    """
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Welcome to {settings.APP_NAME}!"
        msg['From'] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME}>"
        msg['To'] = to_email
        
        part = MIMEText(html_content, 'html')
        msg.attach(part)
        
        # Send email via Gmail SMTP
        if settings.SMTP_PORT == 465:
            server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30)
        else:
            server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30)
            server.starttls()
        
        try:
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)
        finally:
            server.quit()
        
        return {
            "success": True,
            "message": "Welcome email sent successfully",
            "email_id": None
        }
        
    except Exception as e:
        print(f"Error sending welcome email: {e}")
        return {"success": False, "message": str(e)}
