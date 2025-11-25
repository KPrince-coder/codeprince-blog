"""
Email templates package
Contains all email templates for the application
"""

from .invitation import get_invitation_template
from .welcome import get_welcome_template
from .password_reset import get_password_reset_template
from .magic_link import get_magic_link_template
from .email_confirmation import get_email_confirmation_template

__all__ = [
    'get_invitation_template',
    'get_welcome_template',
    'get_password_reset_template',
    'get_magic_link_template',
    'get_email_confirmation_template',
]
