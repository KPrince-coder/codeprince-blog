-- =============================================
-- STORAGE BUCKETS SETUP
-- =============================================
-- This migration creates storage buckets for avatars and post images
-- with appropriate policies for secure access

-- =============================================
-- 1. CREATE AVATARS BUCKET
-- =============================================

-- Insert bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,  -- Public bucket so avatars are accessible
  2097152,  -- 2MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 2. AVATARS BUCKET POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;

-- Policy 1: Allow authenticated users to upload their own avatar
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 2: Allow authenticated users to update their own avatar
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 3: Allow public read access to all avatars
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Policy 4: Allow users to delete their own avatar
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- =============================================
-- 3. CREATE POST-IMAGES BUCKET
-- =============================================

-- Insert bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'post-images',
  'post-images',
  true,  -- Public bucket so post images are accessible
  5242880,  -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 4. POST-IMAGES BUCKET POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Authenticated users can upload post images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update post images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view post images" ON storage.objects;
DROP POLICY IF EXISTS "Authors can delete post images" ON storage.objects;

-- Policy 1: Allow authenticated users to upload post images
CREATE POLICY "Authenticated users can upload post images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('author', 'editor', 'admin')
  )
);

-- Policy 2: Allow authenticated users to update post images
CREATE POLICY "Authenticated users can update post images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('author', 'editor', 'admin')
  )
);

-- Policy 3: Allow public read access to all post images
CREATE POLICY "Public can view post images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'post-images');

-- Policy 4: Allow authors/editors/admins to delete post images
CREATE POLICY "Authors can delete post images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('author', 'editor', 'admin')
  )
);

-- =============================================
-- 5. VERIFICATION
-- =============================================

-- Verify buckets were created
DO $$
DECLARE
  avatars_exists boolean;
  post_images_exists boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'avatars') INTO avatars_exists;
  SELECT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'post-images') INTO post_images_exists;
  
  IF avatars_exists THEN
    RAISE NOTICE '✓ Avatars bucket created successfully';
  ELSE
    RAISE WARNING '✗ Avatars bucket creation failed';
  END IF;
  
  IF post_images_exists THEN
    RAISE NOTICE '✓ Post-images bucket created successfully';
  ELSE
    RAISE WARNING '✗ Post-images bucket creation failed';
  END IF;
END $$;
