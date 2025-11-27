-- =============================================
-- ADD IMAGE FIELDS MIGRATION
-- =============================================
-- Version: 20251130000001
-- Description: Adds featured_image_url and featured_image_path columns
-- Created: 2025-11-30

-- Add new columns if they don't exist
ALTER TABLE posts ADD COLUMN IF NOT EXISTS featured_image_url TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS featured_image_path TEXT;

-- Migrate existing image_url data to featured_image_url
UPDATE posts 
SET featured_image_url = image_url 
WHERE featured_image_url IS NULL AND image_url IS NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN posts.featured_image_url IS 'Full URL for the featured image (external or Supabase)';
COMMENT ON COLUMN posts.featured_image_path IS 'Supabase storage path for the featured image (for deletion/management)';
