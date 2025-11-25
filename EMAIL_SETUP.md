# Email Setup Guide - Resend Integration

## ✅ What's Configured

Your blog now uses **Resend** for sending invitation emails with a beautiful, professional template.

## 🔑 Get Your Resend API Key

1. Go to: <https://resend.com/api-keys>
2. Click "Create API Key"
3. Name it: "Blog Backend"
4. Copy the key (starts with `re_...`)

## ⚙️ Configure Backend

Edit `backend/.env` and add:

```env
RESEND_API_KEY="re_your_actual_api_key_here"
RESEND_FROM_EMAIL="onboarding@resend.dev"
```

**Important**:

- Use `onboarding@resend.dev` for testing (works immediately)
- For production, use your verified domain: `noreply@codeprince.qzz.io`

## 🚀 Start Backend

```bash
cd backend
uv run fastapi dev app/main.py
```

## 📧 Test Email Sending

1. Go to Users Manager in your app
2. Click "Invite User"
3. Enter an email address
4. Click "Send Invitation"
5. Check Resend Dashboard: <https://resend.com/emails>

## 🎨 Email Template Features

The invitation email includes:

- ✅ Beautiful gradient design
- ✅ Responsive layout
- ✅ Clear call-to-action button
- ✅ Role information
- ✅ Inviter name (if available)
- ✅ Expiration notice
- ✅ Plain text fallback

## 🔧 Troubleshooting

### "RESEND_API_KEY not configured"

- Make sure you added the API key to `backend/.env`
- Restart the backend server

### "Failed to send invitation email"

- Check your Resend API key is valid
- Check Resend dashboard for error details
- Make sure you have credits/quota available

### Email not received

- Check spam folder
- Verify email address is correct
- Check Resend dashboard for delivery status

## 📊 Monitor Emails

View all sent emails:

- Dashboard: <https://resend.com/emails>
- See delivery status, opens, clicks
- Debug any issues

## 🎯 Production Setup

When ready for production:

1. **Verify your domain** in Resend
2. **Update `.env`**:

   ```env
   RESEND_FROM_EMAIL="noreply@codeprince.qzz.io"
   ```

3. **Restart backend**

## 💡 Customization

To customize the email template, edit:
`backend/app/services/email.py` → `send_invitation_email()`

You can change:

- Colors and styling
- Email content
- Button text
- Footer information

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `RESEND_API_KEY` | Your Resend API key | `re_123abc...` |
| `RESEND_FROM_EMAIL` | Sender email address | `noreply@yourdomain.com` |

## ✨ Features

- **Automatic cleanup**: If email fails, user is deleted
- **Error handling**: Detailed error messages
- **Logging**: All email sends are logged
- **Async**: Non-blocking email sending
- **Professional**: Beautiful HTML template

---

**You're all set!** Just add your Resend API key and start inviting users! 🎉
