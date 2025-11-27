-- Quick verification script for admin registration setup
-- Run this in Supabase SQL Editor to check if everything is configured correctly

-- 1. Check if app_settings table exists and has admin_secret
SELECT * FROM app_settings WHERE key = 'admin_secret';

-- 2. Check if handle_new_user function exists and its definition
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 3. Check if the trigger is attached to auth.users
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';

-- 4. Test profiles table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
