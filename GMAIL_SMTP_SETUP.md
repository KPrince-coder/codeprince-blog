# Gmail SMTP Setup Guide

## ✅ Why Gmail SMTP?

- ✅ **Free**: 500 emails/day
- ✅ **Reliable**: Google's infrastructure
- ✅ **No DNS setup**: Works immediately
- ✅ **Trusted**: High deliverability

## 🔑 Step 1: Generate Gmail App Password

1. **Go to Google Account Security**:
   - Visit: <https://myaccount.google.com/security>

2. **Enable 2-Step Verification** (if not already enabled):
   - Click "2-Step Verification"
   - Follow the setup process

3. **Generate App Password**:
   - Visit: <https://myaccount.google.com/apppasswords>
   - Select app: "Mail"
   - Select device: "Other (Custom name)"
   - Enter name: "Blog Backend"
   - Click "Generate"
   - **Copy the 16-character password** (e.g., `abcd efgh ijkl mnop`)
   - Remove spaces: `abcdefghijklmnop`

## ⚙️ Step 2: Configure Backend

Edit `backend/.env`:

```env
# Email Service (Gmail SMTP)
SMTP_USERNAME="your-email@gmail.com"
SMTP_PASSWORD="abcdefghijklmnop"
SMTP_FROM_EMAIL="your-email@gmail.com"
SMTP_FROM_NAME="Professional AI Blog"
```

**Replace:**

- `your-email@gmail.com` with your actual Gmail address
- `abcdefghijklmnop` with your generated app password (no spaces)

## 🚀 Step 3: Restart Backend

```bash
cd backend
uv run fastapi dev app/main.py
```

## 📧 Step 4: Test Email Sending

1. Go to Users Manager
2. Click "Invite User"
3. Enter an email address
4. Click "Send Invitation"
5. Check your inbox!

## ✨ Features

Your invitation emails include:

- Beautiful gradient design
- Responsive layout
- Clear call-to-action button
- Role information
- Inviter name
- Expiration notice

## 🔧 Troubleshooting

### "SMTP credentials not configured"

- Make sure you added `SMTP_USERNAME` and `SMTP_PASSWORD` to `.env`
- Restart the backend server

### "Authentication failed"

- Double-check your Gmail address
- Make sure you're using the **App Password**, not your regular Gmail password
- Remove any spaces from the app password

### "Less secure app access"

- You don't need to enable "Less secure app access"
- App Passwords work with 2-Step Verification

### Email not received

- Check spam folder
- Verify the recipient email is correct
- Check backend logs for errors

## 📊 Limits

Gmail SMTP limits:

- **500 emails per day** (free)
- **2,000 emails per day** (Google Workspace)

This is more than enough for a blog!

## 🔒 Security

- ✅ App Password is separate from your main password
- ✅ Can be revoked anytime
- ✅ Only works for SMTP, not full account access
- ✅ Encrypted connection (TLS)

## 💡 Tips

1. **Use a dedicated email**: Create a separate Gmail account for your blog
2. **Monitor usage**: Check Gmail's sent folder
3. **Revoke if needed**: Delete app password from Google Account settings

## 🎯 Production Ready

Gmail SMTP is production-ready for small to medium blogs. For high-volume:

- Consider SendGrid, Mailgun, or AWS SES
- But Gmail is perfect for getting started!

---

**You're all set!** Add your Gmail credentials and start sending beautiful invitation emails! 🎉
