-- Add invitation tracking to profiles table
-- This migration adds columns to track user invitations

-- =============================================
-- 1. ADD INVITATION TRACKING COLUMNS
-- =============================================

-- Add invitation_sent_at column to track when invitation was sent
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMPTZ;

-- Add invited_by column to track who sent the invitation
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES profiles(id) ON DELETE SET NULL;

-- =============================================
-- 2. ADD COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON COLUMN profiles.invitation_sent_at IS 
  'Timestamp when the user invitation was sent. NULL if user was not invited or registered directly.';

COMMENT ON COLUMN profiles.invited_by IS 
  'ID of the admin user who sent the invitation. NULL if user registered directly.';

-- =============================================
-- 3. ADD INDEX FOR PERFORMANCE
-- =============================================

-- Index for finding pending invitations
CREATE INDEX IF NOT EXISTS profiles_invitation_sent_at_idx 
ON profiles(invitation_sent_at) 
WHERE invitation_sent_at IS NOT NULL;

-- Index for finding who invited whom
CREATE INDEX IF NOT EXISTS profiles_invited_by_idx 
ON profiles(invited_by) 
WHERE invited_by IS NOT NULL;

-- =============================================
-- 4. CREATE HELPER FUNCTION
-- =============================================

-- Function to check if user has pending invitation
CREATE OR REPLACE FUNCTION public.has_pending_invitation(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM profiles p
    JOIN auth.users u ON u.id = p.id
    WHERE p.id = user_id
    AND p.invitation_sent_at IS NOT NULL
    AND u.email_confirmed_at IS NULL
  );
$$;

COMMENT ON FUNCTION public.has_pending_invitation IS 
  'Returns true if the user has a pending invitation (invited but not yet confirmed email)';

-- =============================================
-- 5. CREATE VIEW FOR INVITATION STATS
-- =============================================

CREATE OR REPLACE VIEW invitation_stats AS
SELECT 
  COUNT(*) FILTER (WHERE invitation_sent_at IS NOT NULL) AS total_invited,
  COUNT(*) FILTER (WHERE invitation_sent_at IS NOT NULL AND created_at > invitation_sent_at) AS accepted_invitations,
  COUNT(DISTINCT invited_by) AS total_inviters
FROM profiles;

COMMENT ON VIEW invitation_stats IS 
  'Provides statistics about user invitations';

-- =============================================
-- 6. UPDATE RLS POLICIES FOR NEW COLUMNS
-- =============================================

-- Users can view invitation info for their own profile
-- (already covered by existing "profiles_select_public" policy)

-- Only admins can update invitation tracking fields
CREATE POLICY "profiles_update_invitation_admin" 
ON profiles FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
)
WITH CHECK (
  -- Only allow updating invitation fields by admins
  (invitation_sent_at IS NOT DISTINCT FROM profiles.invitation_sent_at OR
   invited_by IS NOT DISTINCT FROM profiles.invited_by OR
   EXISTS (
     SELECT 1 FROM profiles 
     WHERE id = auth.uid() 
     AND role = 'admin'
   ))
);

-- =============================================
-- ROLLBACK SCRIPT (for reference, do not run)
-- =============================================

/*
-- To rollback this migration, run:

DROP VIEW IF EXISTS invitation_stats;
DROP FUNCTION IF EXISTS public.has_pending_invitation(uuid);
DROP INDEX IF EXISTS profiles_invited_by_idx;
DROP INDEX IF EXISTS profiles_invitation_sent_at_idx;
DROP POLICY IF EXISTS "profiles_update_invitation_admin" ON profiles;
ALTER TABLE profiles DROP COLUMN IF EXISTS invited_by;
ALTER TABLE profiles DROP COLUMN IF EXISTS invitation_sent_at;
*/
