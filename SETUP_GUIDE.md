# Complete Setup Guide

## Prerequisites

- Node.js 18+ installed
- Python 3.11+ installed
- Supabase account created
- UV package manager installed (`pip install uv`)

## Step 1: Supabase Setup

### 1.1 Apply Database Migrations

Go to your Supabase Dashboard → SQL Editor and run these migrations **in order**:

1. **Initial Schema** (`frontend/supabase/migrations/20251123000000_initial_schema.sql`)
2. **RBAC Schema** (`frontend/supabase/migrations/20251124000000_rbac_schema.sql`)
3. **Edge Functions** (`frontend/supabase/migrations/20251125000000_edge_functions.sql`)
4. **Dynamic Admin Secret** (`frontend/supabase/migrations/20251126000000_dynamic_admin_secret.sql`)
5. **Fix Auth Flow** (`frontend/supabase/migrations/20251127000000_fix_auth_flow.sql`)
6. **Setup Storage** (`frontend/supabase/migrations/20251129000000_setup_storage.sql`) ⭐ **NEW**

### 1.2 Configure Authentication

1. Go to **Authentication** → **Providers** → **Email**
2. **For Development**: Disable "Confirm email" option
3. **For Production**: Keep it enabled and configure email templates
4. Save changes

### 1.3 Verify Storage Buckets

After running the storage migration (step 6 above), verify buckets were created:

1. Go to Supabase Dashboard → **Storage**
2. You should see two buckets:
   - `avatars` (Public, 2MB limit)
   - `post-images` (Public, 5MB limit)

> **Note:** The storage migration automatically creates these buckets with proper policies. If you see any errors or need manual setup, refer to `frontend/supabase/STORAGE_SETUP.md`.

### 1.4 Verify Database Setup

Run this query in SQL Editor to verify everything is set up:

```sql
-- Check if trigger exists
SELECT 
  tgname as trigger_name,
  tgenabled as enabled
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';

-- Check if function exists
SELECT 
  proname as function_name,
  prosrc as source
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- Check profiles table structure
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;

-- Check if app_settings has admin secret
SELECT * FROM app_settings WHERE key = 'admin_secret';
```

## Step 2: Backend Setup

### 2.1 Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
APP_NAME="Professional AI Blog"
DEBUG=True

# Get these from Supabase Dashboard → Settings → API
SUPABASE_URL="https://<ID>.supabase.co"
SUPABASE_KEY="your-anon-key-here"

# Get from Google AI Studio
GEMINI_API_KEY="your-gemini-api-key"
```

### 2.2 Install Dependencies & Run

```bash
# Install dependencies
uv sync

# Run backend server
uv run fastapi dev app/main.py
```

Backend should be running on `http://localhost:8000`

## Step 3: Frontend Setup

### 3.1 Configure Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
# Get these from Supabase Dashboard → Settings → API
VITE_SUPABASE_URL="https://<ID>.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key-here"
```

### 3.2 Install Dependencies & Run

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend should be running on `http://localhost:5173` or `http://localhost:5174`

## Step 4: Test Registration & Login

### 4.1 Register First User (Admin)

1. Go to `http://localhost:5173/register`
2. Fill in the form:
   - Full Name: Your Name
   - Email: <your@email.com>
   - Password: (min 6 characters)
   - Username: (optional)
3. Click "Create Account"
4. **First user is automatically admin!**

### 4.2 Register Additional Users

**As Author:**

- Just register normally without admin secret

**As Admin:**

- Click "I have an invite code"
- Enter admin secret: `blog_admin_2024`
- Complete registration

### 4.3 Login

1. Go to `http://localhost:5173/login`
2. Enter email and password
3. Should redirect to `/admin/dashboard`

## Step 5: Verify Everything Works

### 5.1 Check Backend API

```bash
# Test posts endpoint
curl http://localhost:8000/api/posts/

# Should return empty array: []
```

### 5.2 Check Frontend

- Home page should load without errors
- Registration should work
- Login should work
- Dashboard should be accessible after login

## Troubleshooting

### Issue: "CORS Error"

**Solution:**

- Restart backend server
- Check backend is running on port 8000
- Check frontend is on port 5173 or 5174

### Issue: "Registration fails with 500 error"

**Solution:**

1. Check Supabase logs: Dashboard → Logs → Postgres Logs
2. Verify migration `20251127000000_fix_auth_flow.sql` was applied
3. Check email confirmation is disabled (for dev)

### Issue: "Profile not found after login"

**Solution:**

1. Check trigger is working:

   ```sql
   SELECT * FROM profiles;
   ```

2. If no profiles exist, trigger might not be firing
3. Re-run the fix_auth_flow migration

### Issue: "Username already taken"

**Solution:**

- Leave username blank, or
- Choose a different username

### Issue: Backend can't connect to Supabase

**Solution:**

- Verify `SUPABASE_URL` and `SUPABASE_KEY` in `backend/.env`
- Make sure you're using the **anon key**, not service role key
- Restart backend after changing .env

## Production Deployment

### Before deploying

1. ✅ Enable email confirmation
2. ✅ Set up email templates in Supabase
3. ✅ Change `DEBUG=False` in backend
4. ✅ Update CORS origins in `backend/app/middleware/cors.py`
5. ✅ Change admin secret in Supabase:

   ```sql
   UPDATE app_settings 
   SET value = 'your-secure-random-secret'
   WHERE key = 'admin_secret';
   ```

6. ✅ Set up storage buckets (see `frontend/supabase/STORAGE_SETUP.md`)
7. ✅ Configure environment variables on hosting platform

## Support

If you encounter issues:

1. Check browser console for errors
2. Check backend terminal for errors
3. Check Supabase logs
4. Verify all migrations were applied
5. Ensure environment variables are correct
