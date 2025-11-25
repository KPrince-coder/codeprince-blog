-- Complete rewrite of authentication flow following best practices
-- This migration fixes all auth-related issues

-- =============================================
-- 1. CLEAN UP EXISTING CONSTRAINTS
-- =============================================

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile." ON profiles;

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- Fix username constraint to allow multiple NULL values
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_username_key;
DROP INDEX IF EXISTS profiles_username_unique;

-- =============================================
-- 2. UPDATE PROFILES TABLE STRUCTURE
-- =============================================

-- Ensure all necessary columns exist with proper defaults
ALTER TABLE profiles 
  ALTER COLUMN full_name SET DEFAULT '',
  ALTER COLUMN full_name SET NOT NULL;

-- Create partial unique index for username (allows multiple NULLs)
CREATE UNIQUE INDEX profiles_username_unique 
ON profiles (LOWER(username)) 
WHERE username IS NOT NULL AND username != '';

-- Update username constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS username_length;
ALTER TABLE profiles ADD CONSTRAINT username_length 
CHECK (username IS NULL OR username = '' OR char_length(username) >= 3);

-- =============================================
-- 3. CREATE NEW USER REGISTRATION FUNCTION
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  is_first_user boolean;
  new_role user_role;
  stored_secret text;
  user_username text;
  user_full_name text;
BEGIN
  -- Check if this is the first user (will be admin)
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles LIMIT 1) INTO is_first_user;
  
  -- Get admin secret from settings (with fallback)
  BEGIN
    SELECT value INTO stored_secret 
    FROM app_settings 
    WHERE key = 'admin_secret'
    LIMIT 1;
  EXCEPTION
    WHEN OTHERS THEN
      stored_secret := 'blog_admin_2025'; -- Fallback secret
  END;
  
  -- Determine user role
  IF is_first_user THEN
    new_role := 'admin';
  ELSIF (new.raw_user_meta_data->>'admin_secret') IS NOT NULL 
    AND (new.raw_user_meta_data->>'admin_secret') = stored_secret THEN
    new_role := 'admin';
  ELSE
    new_role := 'author';
  END IF;

  -- Extract and clean username
  user_username := TRIM(COALESCE(new.raw_user_meta_data->>'username', ''));
  IF user_username = '' THEN
    user_username := NULL;
  END IF;

  -- Extract full name with fallback
  user_full_name := TRIM(COALESCE(new.raw_user_meta_data->>'full_name', ''));
  IF user_full_name = '' THEN
    user_full_name := SPLIT_PART(new.email, '@', 1); -- Use email prefix as fallback
  END IF;

  -- Insert new profile
  INSERT INTO public.profiles (
    id, 
    full_name, 
    username, 
    avatar_url, 
    role,
    updated_at
  )
  VALUES (
    new.id,
    user_full_name,
    user_username,
    new.raw_user_meta_data->>'avatar_url',
    new_role,
    NOW()
  );

  RETURN new;
  
EXCEPTION
  WHEN unique_violation THEN
    -- Handle duplicate username gracefully
    RAISE EXCEPTION 'Username already taken. Please choose a different username.';
  WHEN OTHERS THEN
    -- Log error details for debugging
    RAISE EXCEPTION 'Error creating user profile: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
END;
$$;

-- =============================================
-- 4. CREATE TRIGGER
-- =============================================

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 5. RECREATE POLICIES WITH PROPER PERMISSIONS
-- =============================================

-- Public read access to profiles
CREATE POLICY "profiles_select_public"
  ON profiles FOR SELECT
  TO public
  USING (true);

-- Users can insert their own profile (backup, trigger should handle this)
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can update any profile
CREATE POLICY "profiles_update_admin"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- =============================================
-- 6. CREATE HELPER FUNCTION FOR PROFILE COMPLETION
-- =============================================

CREATE OR REPLACE FUNCTION public.is_profile_complete(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id
    AND full_name IS NOT NULL
    AND full_name != ''
  );
$$;

-- =============================================
-- 7. ADD INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS profiles_role_idx ON profiles(role);
CREATE INDEX IF NOT EXISTS profiles_updated_at_idx ON profiles(updated_at DESC);

-- =============================================
-- VERIFICATION QUERY (Run separately to test)
-- =============================================

-- SELECT 
--   'Trigger exists' as check_type,
--   EXISTS (
--     SELECT 1 FROM pg_trigger 
--     WHERE tgname = 'on_auth_user_created'
--   ) as result;
