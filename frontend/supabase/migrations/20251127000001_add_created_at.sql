-- Add created_at column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS created_at timestamp with time zone 
DEFAULT timezone('utc'::text, now()) NOT NULL;

-- Set created_at for existing profiles based on updated_at or current time
UPDATE profiles 
SET created_at = COALESCE(updated_at, timezone('utc'::text, now()))
WHERE created_at IS NULL;

-- Add index for performance
CREATE INDEX IF NOT EXISTS profiles_created_at_idx ON profiles(created_at DESC);
