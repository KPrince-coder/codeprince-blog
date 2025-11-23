# Supabase Email Templates

This directory contains HTML email templates for Supabase authentication flows.

## Setup Instructions

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Email Templates**
3. Copy and paste each template below into the corresponding section
4. Configure Site URL in **Settings** → **API** → **Site URL**: `https://yourdomain.com`

---

## 1. Confirm Signup Email

**When to use**: New user registration  
**Supabase Setting**: `Authentication > Email Templates > Confirm signup`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Confirm Your Email</title>
  </head>
  <body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;"
  >
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
          <table
            role="presentation"
            style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center;">
                <h1
                  style="margin: 0; font-size: 28px; font-weight: 700; color: #1a202c;"
                >
                  Welcome to Our Blog!
                </h1>
                <p style="margin: 10px 0 0; font-size: 16px; color: #718096;">
                  Let's get you started 🚀
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Thanks for signing up! We're excited to have you on board.
                </p>
                <p
                  style="margin: 0 0 30px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Please confirm your email address by clicking the button
                  below:
                </p>

                <!-- Button -->
                <table role="presentation" style="margin: 0 auto;">
                  <tr>
                    <td style="border-radius: 6px; background-color: #3b82f6;">
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="display: inline-block; padding: 14px 32px; font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 6px;"
                      >
                        Confirm Email Address
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #718096;"
                >
                  If the button doesn't work, copy and paste this link into your
                  browser:
                </p>
                <p
                  style="margin: 10px 0 0; font-size: 14px; line-height: 20px; color: #3b82f6; word-break: break-all;"
                >
                  {{ .ConfirmationURL }}
                </p>

                <!-- Next Steps -->
                <div
                  style="margin: 40px 0 0; padding: 20px; background-color: #f0f9ff; border-left: 4px solid #3b82f6; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 15px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    ✨ What's Next?
                  </p>
                  <p
                    style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #4a5568;"
                  >
                    After confirming your email, you'll be able to:
                  </p>
                  <ul style="margin: 10px 0 15px 20px; padding: 0;">
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Create and publish blog posts
                    </li>
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Engage with readers
                    </li>
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Track your analytics
                    </li>
                  </ul>
                  <p style="margin: 15px 0 0;">
                    <a
                      href="{{ .SiteURL }}/login"
                      style="color: #3b82f6; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → Sign in to get started
                    </a>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't create an account, you can safely ignore this
                  email.
                </p>
                <p
                  style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center;"
                >
                  <a
                    href="{{ .SiteURL }}"
                    style="color: #3b82f6; text-decoration: none;"
                    >Visit Our Blog</a
                  >
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## 2. Magic Link Email

**When to use**: Passwordless login  
**Supabase Setting**: `Authentication > Email Templates > Magic Link`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Your Magic Link</title>
  </head>
  <body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;"
  >
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
          <table
            role="presentation"
            style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center;">
                <h1
                  style="margin: 0; font-size: 28px; font-weight: 700; color: #1a202c;"
                >
                  Your Magic Link ✨
                </h1>
                <p style="margin: 10px 0 0; font-size: 16px; color: #718096;">
                  Sign in with one click
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Click the link below to sign in to your account. No password
                  needed!
                </p>

                <!-- Button -->
                <table role="presentation" style="margin: 0 auto;">
                  <tr>
                    <td style="border-radius: 6px; background-color: #10b981;">
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="display: inline-block; padding: 14px 32px; font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 6px;"
                      >
                        Sign In Now
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #718096;"
                >
                  Or copy and paste this link:
                </p>
                <p
                  style="margin: 10px 0 0; font-size: 14px; line-height: 20px; color: #10b981; word-break: break-all;"
                >
                  {{ .ConfirmationURL }}
                </p>

                <!-- Security Notice -->
                <div
                  style="margin: 30px 0 0; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;"
                >
                  <p
                    style="margin: 0; font-size: 14px; line-height: 20px; color: #92400e;"
                  >
                    ⚠️ <strong>Security Notice:</strong> This link expires in
                    <strong>1 hour</strong> for your protection.
                  </p>
                </div>

                <!-- Quick Actions -->
                <div
                  style="margin: 30px 0 0; padding: 20px; background-color: #f0fdf4; border-left: 4px solid #10b981; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 10px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    After signing in:
                  </p>
                  <p style="margin: 0;">
                    <a
                      href="{{ .SiteURL }}/admin/dashboard"
                      style="color: #10b981; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → Go to Dashboard
                    </a>
                  </p>
                  <p style="margin: 10px 0 0;">
                    <a
                      href="{{ .SiteURL }}/admin/posts"
                      style="color: #10b981; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → Create a New Post
                    </a>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't request this link, you can safely ignore this
                  email.
                </p>
                <p
                  style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center;"
                >
                  Need help?
                  <a
                    href="{{ .SiteURL }}"
                    style="color: #10b981; text-decoration: none;"
                    >Visit our support page</a
                  >
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## 3. Reset Password Email

**When to use**: Password reset request  
**Supabase Setting**: `Authentication > Email Templates > Reset password`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reset Your Password</title>
  </head>
  <body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;"
  >
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
          <table
            role="presentation"
            style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center;">
                <h1
                  style="margin: 0; font-size: 28px; font-weight: 700; color: #1a202c;"
                >
                  Reset Your Password 🔐
                </h1>
                <p style="margin: 10px 0 0; font-size: 16px; color: #718096;">
                  Let's get you back in
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Hi there,
                </p>
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  We received a request to reset your password. Click the button
                  below to create a new password:
                </p>

                <!-- Button -->
                <table role="presentation" style="margin: 0 auto;">
                  <tr>
                    <td style="border-radius: 6px; background-color: #f59e0b;">
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="display: inline-block; padding: 14px 32px; font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 6px;"
                      >
                        Reset My Password
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #718096;"
                >
                  Or copy and paste this link:
                </p>
                <p
                  style="margin: 10px 0 0; font-size: 14px; line-height: 20px; color: #f59e0b; word-break: break-all;"
                >
                  {{ .ConfirmationURL }}
                </p>

                <!-- Security Notice -->
                <div
                  style="margin: 30px 0 0; padding: 15px; background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px;"
                >
                  <p
                    style="margin: 0; font-size: 14px; line-height: 20px; color: #991b1b;"
                  >
                    ⚠️ <strong>Important:</strong> This link expires in
                    <strong>1 hour</strong>. If you didn't request this reset,
                    please secure your account immediately.
                  </p>
                </div>

                <!-- After Reset -->
                <div
                  style="margin: 30px 0 0; padding: 20px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 10px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    After resetting your password:
                  </p>
                  <p style="margin: 0 0 5px; font-size: 14px; color: #4a5568;">
                    1. You'll be redirected to set a new password
                  </p>
                  <p style="margin: 0 0 15px; font-size: 14px; color: #4a5568;">
                    2. Use your new password to sign in
                  </p>
                  <p style="margin: 0;">
                    <a
                      href="{{ .SiteURL }}/login"
                      style="color: #f59e0b; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → Go to Sign In Page
                    </a>
                  </p>
                </div>

                <!-- Help Section -->
                <div
                  style="margin: 30px 0 0; padding: 15px; background-color: #f9fafb; border-radius: 4px; text-align: center;"
                >
                  <p style="margin: 0 0 10px; font-size: 14px; color: #4a5568;">
                    <strong>Having trouble?</strong>
                  </p>
                  <p style="margin: 0; font-size: 14px;">
                    <a
                      href="{{ .SiteURL }}/login"
                      style="color: #3b82f6; text-decoration: none;"
                      >Try signing in again</a
                    >
                    or
                    <a
                      href="{{ .SiteURL }}"
                      style="color: #3b82f6; text-decoration: none;"
                      >contact support</a
                    >
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't request a password reset, please ignore this
                  email or contact support if you have concerns.
                </p>
                <p
                  style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center;"
                >
                  <a
                    href="{{ .SiteURL }}"
                    style="color: #f59e0b; text-decoration: none;"
                    >Visit Our Blog</a
                  >
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## 4. Change Email Address

**When to use**: User changes their email  
**Supabase Setting**: `Authentication > Email Templates > Change Email Address`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Confirm Email Change</title>
  </head>
  <body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;"
  >
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
          <table
            role="presentation"
            style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center;">
                <h1
                  style="margin: 0; font-size: 28px; font-weight: 700; color: #1a202c;"
                >
                  Confirm Email Change 📧
                </h1>
                <p style="margin: 10px 0 0; font-size: 16px; color: #718096;">
                  Verify your new email address
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Hi there,
                </p>
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  You recently requested to change your email address. Click the
                  button below to confirm this change:
                </p>

                <!-- Button -->
                <table role="presentation" style="margin: 0 auto;">
                  <tr>
                    <td style="border-radius: 6px; background-color: #8b5cf6;">
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="display: inline-block; padding: 14px 32px; font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 6px;"
                      >
                        Confirm New Email
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #718096;"
                >
                  Or copy and paste this link:
                </p>
                <p
                  style="margin: 10px 0 0; font-size: 14px; line-height: 20px; color: #8b5cf6; word-break: break-all;"
                >
                  {{ .ConfirmationURL }}
                </p>

                <!-- After Confirmation -->
                <div
                  style="margin: 30px 0 0; padding: 20px; background-color: #faf5ff; border-left: 4px solid: #8b5cf6; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 10px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    ✅ After confirmation:
                  </p>
                  <p style="margin: 0 0 5px; font-size: 14px; color: #4a5568;">
                    • Your email will be updated immediately
                  </p>
                  <p style="margin: 0 0 5px; font-size: 14px; color: #4a5568;">
                    • Use your new email to sign in
                  </p>
                  <p style="margin: 0 0 15px; font-size: 14px; color: #4a5568;">
                    • All notifications will be sent to this address
                  </p>
                  <p style="margin: 0;">
                    <a
                      href="{{ .SiteURL }}/admin/settings"
                      style="color: #8b5cf6; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → View Account Settings
                    </a>
                  </p>
                </div>

                <!-- Security Notice -->
                <div
                  style="margin: 20px 0 0; padding: 15px; background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px;"
                >
                  <p
                    style="margin: 0; font-size: 14px; line-height: 20px; color: #991b1b;"
                  >
                    🔒 <strong>Security Tip:</strong> If you didn't request this
                    change, your account may be compromised.
                    <a
                      href="{{ .SiteURL }}/reset-password"
                      style="color: #ef4444; text-decoration: underline;"
                      >Change your password immediately</a
                    >
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  Need help?
                  <a
                    href="{{ .SiteURL }}"
                    style="color: #8b5cf6; text-decoration: none;"
                    >Contact our support team</a
                  >
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## 5. Invite User Email

**When to use**: Admin invites a new user  
**Supabase Setting**: `Authentication > Email Templates > Invite user`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>You've Been Invited!</title>
  </head>
  <body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;"
  >
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
          <table
            role="presentation"
            style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center;">
                <h1
                  style="margin: 0; font-size: 28px; font-weight: 700; color: #1a202c;"
                >
                  You've Been Invited! 🎉
                </h1>
                <p style="margin: 10px 0 0; font-size: 16px; color: #718096;">
                  Join our blog platform
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Hi there,
                </p>
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  You've been invited to join our blog platform! Click the
                  button below to accept your invitation and set up your
                  account:
                </p>

                <!-- Button -->
                <table role="presentation" style="margin: 0 auto;">
                  <tr>
                    <td style="border-radius: 6px; background-color: #ec4899;">
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="display: inline-block; padding: 14px 32px; font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 6px;"
                      >
                        Accept Invitation
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #718096;"
                >
                  Or copy and paste this link:
                </p>
                <p
                  style="margin: 10px 0 0; font-size: 14px; line-height: 20px; color: #ec4899; word-break: break-all;"
                >
                  {{ .ConfirmationURL }}
                </p>

                <!-- Getting Started -->
                <div
                  style="margin: 30px 0 0; padding: 20px; background-color: #fdf2f8; border-left: 4px solid #ec4899; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 15px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    🚀 Getting Started:
                  </p>
                  <p style="margin: 0 0 5px; font-size: 14px; color: #4a5568;">
                    1. Accept the invitation and set your password
                  </p>
                  <p style="margin: 0 0 5px; font-size: 14px; color: #4a5568;">
                    2. Complete your profile
                  </p>
                  <p style="margin: 0 0 15px; font-size: 14px; color: #4a5568;">
                    3. Start creating amazing content!
                  </p>
                  <p style="margin: 0;">
                    <a
                      href="{{ .SiteURL }}"
                      style="color: #ec4899; text-decoration: none; font-weight: 600; font-size: 14px;"
                    >
                      → Explore the Platform
                    </a>
                  </p>
                </div>

                <!-- What You Can Do -->
                <div
                  style="margin: 20px 0 0; padding: 20px; background-color: #f0f9ff; border-left: 4px solid #3b82f6; border-radius: 4px;"
                >
                  <p
                    style="margin: 0 0 15px; font-size: 15px; font-weight: 600; color: #1a202c;"
                  >
                    ✨ What You Can Do:
                  </p>
                  <ul style="margin: 0; padding-left: 20px;">
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Write and publish blog posts
                    </li>
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Collaborate with other writers
                    </li>
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Track your content analytics
                    </li>
                    <li style="margin: 5px 0; font-size: 14px; color: #4a5568;">
                      Engage with your audience
                    </li>
                  </ul>
                </div>

                <!-- Expiry Notice -->
                <div
                  style="margin: 20px 0 0; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;"
                >
                  <p
                    style="margin: 0; font-size: 14px; line-height: 20px; color: #92400e;"
                  >
                    ⏰ <strong>Note:</strong> This invitation expires in
                    <strong>24 hours</strong>. Don't miss out!
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0 0 10px; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  Questions?
                  <a
                    href="{{ .SiteURL }}"
                    style="color: #ec4899; text-decoration: none;"
                    >Check our FAQ</a
                  >
                  or reach out to support.
                </p>
                <p
                  style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center;"
                >
                  If you weren't expecting this invitation, you can safely
                  ignore this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## Template Variables

Supabase provides the following variables you can use in templates:

- `{{ .ConfirmationURL }}` - The confirmation/action URL
- `{{ .Token }}` - The confirmation token
- `{{ .TokenHash }}` - Hashed token
- `{{ .SiteURL }}` - Your site URL (set in Supabase settings)
- `{{ .Email }}` - The user's email address
- `{{ .RedirectTo }}` - Redirect URL after confirmation

---

## Customization Tips

1. **Branding**: Replace colors and fonts to match your brand
2. **Logo**: Add your logo in the header section
3. **Social Links**: Add social media links in footer
4. **Mobile-Friendly**: All templates are responsive by default
5. **Testing**: Test emails thoroughly before deploying

---

## Supabase Configuration

After adding templates, configure these settings in Supabase Dashboard:

### 1. Site URL

Go to **Settings** → **API** → **Site URL**

- Development: `http://localhost:5173`
- Production: `https://yourdomain.com`

### 2. Redirect URLs

Go to **Authentication** → **URL Configuration** → **Redirect URLs**

Add these URLs (both dev and production):

```
http://localhost:5173/reset-password
http://localhost:5173/admin/dashboard
https://yourdomain.com/reset-password
https://yourdomain.com/admin/dashboard
```

### 3. Email Auth Settings

- **Enable Email Confirmations**: ON (for signup verification)
- **Secure Email Change**: ON (requires re-authentication)
- **Double Confirm Email Changes**: ON (extra security)

### 4. Email Rate Limiting

- Configure to prevent abuse
- Recommended: 3-5 emails per hour per user

---

## Testing Checklist

- [ ] Signup confirmation email sends and redirects to login
- [ ] Password reset email sends and opens reset page
- [ ] Magic link email logs user in successfully
- [ ] Email change confirmation works
- [ ] All links point to correct URLs
- [ ] Mobile responsiveness works
- [ ] All CTAs are clickable
- [ ] Fallback text links work
