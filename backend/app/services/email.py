"""
Email service using Gmail SMTP
Handles all email sending functionality with modular templates
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
from typing import Optional
from .email_templates import (
    get_invitation_template,
    get_welcome_template,
    get_password_reset_template,
    get_magic_link_template,
    get_email_confirmation_template,
)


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
        dict: Response from email service
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise Exception("SMTP credentials not configured")
    
    # Get email content from template
    html_content, text_content = get_invitation_template(
        reset_link=reset_link,
        app_name=settings.APP_NAME,
        role=role,
        inviter_name=inviter_name
    )
    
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


async def send_welcome_email(
    to_email: str,
    user_name: str,
    dashboard_url: str = None
) -> dict:
    """
    Send welcome email to a newly registered user
    
    Args:
        to_email: Recipient email address
        user_name: User's name
        dashboard_url: Optional dashboard URL
    
    Returns:
        dict: Response from email service
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        return {"success": False, "message": "Email service not configured"}
    
    # Get email content from template
    html_content, text_content = get_welcome_template(
        user_name=user_name,
        app_name=settings.APP_NAME,
        dashboard_url=dashboard_url
    )
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Welcome to {settings.APP_NAME}!"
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



async def send_password_reset_email(
    to_email: str,
    reset_link: str,
    user_name: str = None
) -> dict:
    """
    Send password reset email
    
    Args:
        to_email: Recipient email address
        reset_link: Password reset link
        user_name: Optional user name
    
    Returns:
        dict: Response from email service
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise Exception("SMTP credentials not configured")
    
    # Get email content from template
    html_content, text_content = get_password_reset_template(
        reset_link=reset_link,
        app_name=settings.APP_NAME,
        user_name=user_name
    )
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Reset your {settings.APP_NAME} password"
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
            
            print(f"Password reset email sent to {to_email}")
            
            return {
                "success": True,
                "message": "Password reset email sent successfully",
                "email_id": None
            }
        finally:
            server.quit()
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error sending password reset email: {error_msg}")
        raise Exception(f"Failed to send password reset email: {error_msg}")


async def send_magic_link_email(
    to_email: str,
    magic_link: str
) -> dict:
    """
    Send magic link email for passwordless login
    
    Args:
        to_email: Recipient email address
        magic_link: Magic link URL
    
    Returns:
        dict: Response from email service
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise Exception("SMTP credentials not configured")
    
    # Get email content from template
    html_content, text_content = get_magic_link_template(
        magic_link=magic_link,
        app_name=settings.APP_NAME,
        user_email=to_email
    )
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Sign in to {settings.APP_NAME}"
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
            
            print(f"Magic link email sent to {to_email}")
            
            return {
                "success": True,
                "message": "Magic link email sent successfully",
                "email_id": None
            }
        finally:
            server.quit()
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error sending magic link email: {error_msg}")
        raise Exception(f"Failed to send magic link email: {error_msg}")


async def send_email_confirmation(
    to_email: str,
    confirmation_link: str,
    user_name: str = None
) -> dict:
    """
    Send email confirmation email
    
    Args:
        to_email: Recipient email address
        confirmation_link: Email confirmation link
        user_name: Optional user name
    
    Returns:
        dict: Response from email service
    """
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise Exception("SMTP credentials not configured")
    
    # Get email content from template
    html_content, text_content = get_email_confirmation_template(
        confirmation_link=confirmation_link,
        app_name=settings.APP_NAME,
        user_name=user_name
    )
    
    try:
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Confirm your {settings.APP_NAME} email"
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
            
            print(f"Email confirmation sent to {to_email}")
            
            return {
                "success": True,
                "message": "Email confirmation sent successfully",
                "email_id": None
            }
        finally:
            server.quit()
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error sending email confirmation: {error_msg}")
        raise Exception(f"Failed to send email confirmation: {error_msg}")
