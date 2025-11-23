# Supabase Email Templates

This directory contains HTML email templates for Supabase authentication flows.

## Setup Instructions

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Email Templates**
3. Copy and paste each template below into the corresponding section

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
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't create an account, you can safely ignore this
                  email.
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
                  Your Magic Link
                </h1>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 0 40px 40px;">
                <p
                  style="margin: 0 0 20px; font-size: 16px; line-height: 24px; color: #4a5568;"
                >
                  Click the link below to sign in to your account:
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
                        Sign In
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

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #e53e3e;"
                >
                  ⚠️ This link expires in 1 hour.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't request this link, you can safely ignore this
                  email.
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
                  Reset Your Password
                </h1>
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
                        Reset Password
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

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #e53e3e;"
                >
                  ⚠️ This link expires in 1 hour.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't request a password reset, please ignore this
                  email or contact support if you have concerns.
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
                  Confirm Email Change
                </h1>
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
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
                >
                  If you didn't request this change, please contact support
                  immediately.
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
                  You've Been Invited!
                </h1>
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

                <p
                  style="margin: 30px 0 0; font-size: 14px; line-height: 20px; color: #e53e3e;"
                >
                  ⚠️ This invitation expires in 24 hours.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="padding: 30px 40px; background-color: #f7fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;"
              >
                <p
                  style="margin: 0; font-size: 14px; line-height: 20px; color: #718096; text-align: center;"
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
3. **Footer Links**: Add social media links or unsubscribe options
4. **Mobile-Friendly**: All templates are responsive by default
5. **Testing**: Test emails thoroughly before deploying

---

## Supabase Configuration

After adding templates, configure these settings in Supabase Dashboard:

1. **Site URL**: `https://yourdomain.com`
2. **Redirect URLs**: Add your allowed callback URLs

   - `http://localhost:5173/reset-password` (development)
   - `https://yourdomain.com/reset-password` (production)

3. **Email Auth**: Enable/disable as needed
4. **Rate Limiting**: Configure to prevent abuse
