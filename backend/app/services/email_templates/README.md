# Email Templates

This directory contains modular email templates for all system emails.

## Structure

```text
email_templates/
├── __init__.py              # Package exports
├── base.py                  # Base template and common components
├── invitation.py            # User invitation emails
├── welcome.py               # Welcome emails for new users
├── password_reset.py        # Password reset emails
├── magic_link.py            # Magic link (passwordless) login
└── email_confirmation.py    # Email confirmation emails
```

## Available Templates

### 1. Invitation Email

**File:** `invitation.py`  
**Function:** `get_invitation_template()`  
**Use Case:** When admin invites a new user

```python
from app.services.email_templates import get_invitation_template

html, text = get_invitation_template(
    reset_link="https://example.com/accept-invite?token=...",
    app_name="My Blog",
    role="editor",
    inviter_name="John Doe"
)
```

### 2. Welcome Email

**File:** `welcome.py`  
**Function:** `get_welcome_template()`  
**Use Case:** After user successfully registers

```python
from app.services.email_templates import get_welcome_template

html, text = get_welcome_template(
    user_name="Jane Smith",
    app_name="My Blog",
    dashboard_url="https://example.com/dashboard"
)
```

### 3. Password Reset Email

**File:** `password_reset.py`  
**Function:** `get_password_reset_template()`  
**Use Case:** When user requests password reset

```python
from app.services.email_templates import get_password_reset_template

html, text = get_password_reset_template(
    reset_link="https://example.com/reset-password?token=...",
    app_name="My Blog",
    user_name="Jane Smith"
)
```

### 4. Magic Link Email

**File:** `magic_link.py`  
**Function:** `get_magic_link_template()`  
**Use Case:** Passwordless login via email link

```python
from app.services.email_templates import get_magic_link_template

html, text = get_magic_link_template(
    magic_link="https://example.com/auth/verify?token=...",
    app_name="My Blog",
    user_email="user@example.com"
)
```

### 5. Email Confirmation

**File:** `email_confirmation.py`  
**Function:** `get_email_confirmation_template()`  
**Use Case:** Verify email address after registration

```python
from app.services.email_templates import get_email_confirmation_template

html, text = get_email_confirmation_template(
    confirmation_link="https://example.com/confirm-email?token=...",
    app_name="My Blog",
    user_name="Jane Smith"
)
```

## Base Template

All templates use the base template from `base.py` which provides:

- Consistent styling and branding
- Responsive design
- Mobile-friendly layout
- Common components (buttons, links, footer)

### Common Components

**Button:**

```python
from app.services.email_templates.base import get_button_html

button = get_button_html("https://example.com", "Click Here")
```

**Link Fallback:**

```python
from app.services.email_templates.base import get_link_fallback

fallback = get_link_fallback("https://example.com")
```

## Usage in Email Service

The email service (`email.py`) uses these templates:

```python
from app.services.email_templates import get_invitation_template

async def send_invitation_email(to_email, reset_link, role, inviter_name):
    html_content, text_content = get_invitation_template(
        reset_link=reset_link,
        app_name=settings.APP_NAME,
        role=role,
        inviter_name=inviter_name
    )
    
    # Send email with html_content and text_content
    ...
```

## Template Return Format

All template functions return a tuple:

```python
(html_content: str, text_content: str)
```

- `html_content`: Rich HTML email with styling
- `text_content`: Plain text fallback for email clients that don't support HTML

## Customization

### Changing Colors

Edit `base.py` to change the gradient colors:

```python
# Current gradient: Purple to Blue
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

# Change to your brand colors
background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
```

### Adding New Templates

1. Create a new file in `email_templates/`
2. Import base components:

   ```python
   from .base import get_base_template, get_button_html, get_link_fallback
   ```

3. Create template function that returns `(html, text)` tuple
4. Export in `__init__.py`
5. Use in `email.py`

### Example: New Template

```python
# email_templates/notification.py
from .base import get_base_template, get_button_html

def get_notification_template(message: str, app_name: str) -> tuple[str, str]:
    content = f"""
    <tr>
        <td style="padding: 40px;">
            <p>{message}</p>
            {get_button_html("https://example.com", "View Details")}
        </td>
    </tr>
    """
    
    html_content = get_base_template(content, app_name)
    text_content = f"{message}\n\nView Details: https://example.com"
    
    return html_content, text_content
```

## Testing

Test templates by calling them directly:

```python
from app.services.email_templates import get_welcome_template

html, text = get_welcome_template("Test User", "My App")
print(html)  # View HTML output
print(text)  # View text output
```

## Best Practices

1. ✅ Always provide both HTML and text versions
2. ✅ Keep email width at 600px for compatibility
3. ✅ Use inline CSS (no external stylesheets)
4. ✅ Test on multiple email clients
5. ✅ Include unsubscribe links (for marketing emails)
6. ✅ Keep subject lines under 50 characters
7. ✅ Use clear call-to-action buttons
8. ✅ Provide link fallbacks for buttons

## Email Client Compatibility

These templates are tested and compatible with:

- Gmail (Web, iOS, Android)
- Outlook (Web, Desktop)
- Apple Mail (macOS, iOS)
- Yahoo Mail
- ProtonMail
- Thunderbird

## Security Notes

- Never include sensitive data in emails
- Use HTTPS for all links
- Set appropriate link expiration times
- Include security warnings in templates
- Validate all user input before templating
