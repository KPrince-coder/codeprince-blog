# Professional AI Blog - Setup Instructions

## Quick Start Guide

### Prerequisites

- Node.js 18+ installed
- Python 3.11+ installed  
- Supabase account created
- UV package manager (`pip install uv`)

---

## Step 1: Get Your Supabase Service Role Key

1. Go to your Supabase Dashboard: <https://supabase.com/dashboard>
2. Select your project
3. Navigate to **Settings** → **API**
4. Copy these three values:
   - **Project URL**: `https://your-project.supabase.co`
   - **anon public** key (under "Project API keys")
   - **service_role** key (under "Project API keys") ⚠️ **Keep this secret!**

---

## Step 2: Configure Backend

```bash
cd backend
```

Edit `backend/.env` and add your Supabase keys:

```env
APP_NAME="Professional AI Blog"
DEBUG=True

# Supabase Configuration
SUPABASE_URL="https://jsnzosfcrbdhyjiskcnb.supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# AI Configuration
GEMINI_API_KEY="AIzaSyCjfl07CovsWVyRfuPqgiKlL8325JX4t5U"
```

⚠️ **Security Note**: The service role key bypasses Row Level Security. Never expose it to the frontend or commit it to version control!

---

## Step 3: Start Backend

```bash
cd backend
uv sync
uv run fastapi dev app/main.py
```

Backend will run on `http://localhost:8000`

---

## Step 4: Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## Step 5: Test User Invitation

1. Register your first user (will be auto-admin)
2. Login to dashboard
3. Go to Users Manager
4. Click "Invite User"
5. Fill in the form and click "Send Invitation"
6. User will receive a password reset email from Supabase

---

## Features Now Working

✅ **User Registration & Login**

- First user is automatically admin
- Subsequent users are authors by default
- Admin secret for additional admins

✅ **User Invitation System**

- Admins can invite users via email
- Uses backend service role key (secure)
- Sends password reset email automatically
- Users set their own password

✅ **Role Management**

- Admins can change user roles
- Prevents self-demotion
- Four roles: admin, editor, author, viewer

✅ **User Management**

- View all users with details
- See email addresses (via admin API)
- Post counts per user
- Delete users (admin only)

---

## API Endpoints

### Users API (`/api/users`)

**POST `/api/users/invite`** - Invite new user (admin only)

```json
{
  "email": "user@example.com",
  "role": "author",
  "full_name": "John Doe",
  "username": "johndoe"
}
```

**GET `/api/users/`** - Get all users (admin/editor)

**PATCH `/api/users/{user_id}/role`** - Update user role (admin only)

```json
{
  "role": "editor"
}
```

**DELETE `/api/users/{user_id}`** - Delete user (admin only)

---

## Security Best Practices Implemented

1. ✅ **Service role key on backend only** - Never exposed to frontend
2. ✅ **JWT authentication** - All admin endpoints require valid token
3. ✅ **Role-based access control** - Verified on every request
4. ✅ **Input validation** - Pydantic models validate all inputs
5. ✅ **Error handling** - Specific error messages without exposing internals
6. ✅ **Self-protection** - Users can't delete themselves or change own admin role
7. ✅ **Secure password generation** - Cryptographically secure temporary passwords
8. ✅ **Email confirmation** - Auto-confirmed with password reset flow

---

## Troubleshooting

### "Service role key not configured"

- Make sure `SUPABASE_SERVICE_ROLE_KEY` is set in `backend/.env`
- Restart the backend server after adding it

### "User not allowed" error

- This means you're using the anon key instead of service role key
- Check that backend is using the correct key

### Email not sending

- Go to Supabase Dashboard → Authentication → Email Templates
- Configure SMTP settings or use Supabase's built-in email service
- For development, you can check emails in Supabase Dashboard → Authentication → Users

### Backend can't start

- Check all environment variables are set
- Make sure UV is installed: `pip install uv`
- Try: `cd backend && uv sync --reinstall`

---

## Production Deployment Checklist

Before deploying to production:

1. ✅ Set `DEBUG=False` in backend `.env`
2. ✅ Update CORS origins in `backend/app/middleware/cors.py`
3. ✅ Use environment variables on hosting platform (don't commit `.env`)
4. ✅ Enable email confirmation in Supabase
5. ✅ Configure custom SMTP for emails
6. ✅ Change admin secret in database
7. ✅ Set up SSL/TLS certificates
8. ✅ Configure rate limiting
9. ✅ Set up monitoring and logging
10. ✅ Regular database backups

---

## Architecture

```
Frontend (React + Supabase Client)
    ↓ (anon key - public operations)
Supabase (Auth + Database)
    ↑ (service role key - admin operations)
Backend (FastAPI)
```

**Why this architecture?**

- Frontend uses anon key for user auth and data access (RLS protected)
- Backend uses service role key for admin operations (bypasses RLS)
- Secure: Service role key never exposed to client
- Scalable: Backend can add more admin features without frontend changes
- Maintainable: Clear separation of concerns

---

## Support

If you encounter issues:

1. Check backend terminal for errors
2. Check browser console for errors
3. Check Supabase logs (Dashboard → Logs)
4. Verify all environment variables are set
5. Ensure migrations were applied

For more help, check the main `SETUP_GUIDE.md` file.
