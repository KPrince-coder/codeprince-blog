-- =============================================
-- ENHANCED BLOG POSTS SCHEMA MIGRATION
-- =============================================
-- Version: 20251130000000
-- Description: Adds SEO, metadata, categories, tags, and publishing features
-- Compatibility: Builds on existing schema without conflicts
-- Created: 2025-11-26

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. ADD NEW COLUMNS TO POSTS TABLE
-- =============================================

-- SEO & Metadata Fields
ALTER TABLE posts ADD COLUMN IF NOT EXISTS meta_description TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS focus_keyword VARCHAR(100);

-- Image Alt Text (works with both storage path and external URL)
ALTER TABLE posts ADD COLUMN IF NOT EXISTS featured_image_alt TEXT;

-- Open Graph & Social Media
ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_title VARCHAR(70);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_description VARCHAR(200);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_image_url TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS twitter_card_type VARCHAR(20) DEFAULT 'summary_large_image';

-- Publishing & Scheduling
ALTER TABLE posts ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) DEFAULT 'public';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS password VARCHAR(255);

-- Organization
ALTER TABLE posts ADD COLUMN IF NOT EXISTS category_id UUID;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS canonical_url TEXT;

-- Engagement Settings
ALTER TABLE posts ADD COLUMN IF NOT EXISTS enable_comments BOOLEAN DEFAULT true;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS enable_toc BOOLEAN DEFAULT false;

-- AI-Generated Scores
ALTER TABLE posts ADD COLUMN IF NOT EXISTS seo_score INTEGER;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS readability_score INTEGER;

-- =============================================
-- 2. CREATE CATEGORIES TABLE (Hierarchical)
-- =============================================

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure category names are unique within the same parent
    CONSTRAINT unique_category_name_per_parent UNIQUE (name, parent_id)
);

-- Enable RLS for categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Categories are publicly viewable
DROP POLICY IF EXISTS "categories_select_public" ON categories;
CREATE POLICY "categories_select_public"
ON categories FOR SELECT
TO public
USING (true);

-- Only admins and editors can manage categories
DROP POLICY IF EXISTS "categories_insert_admin" ON categories;
CREATE POLICY "categories_insert_admin"
ON categories FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'editor')
  )
);

DROP POLICY IF EXISTS "categories_update_admin" ON categories;
CREATE POLICY "categories_update_admin"
ON categories FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'editor')
  )
);

DROP POLICY IF EXISTS "categories_delete_admin" ON categories;
CREATE POLICY "categories_delete_admin"
ON categories FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- =============================================
-- 3. CREATE TAGS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for tags
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

-- Tags are publicly viewable
DROP POLICY IF EXISTS "tags_select_public" ON tags;
CREATE POLICY "tags_select_public"
ON tags FOR SELECT
TO public
USING (true);

-- Authors and above can create tags
DROP POLICY IF EXISTS "tags_insert_author" ON tags;
CREATE POLICY "tags_insert_author"
ON tags FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'editor', 'author')
  )
);

-- Only admins can update/delete tags
DROP POLICY IF EXISTS "tags_update_admin" ON tags;
CREATE POLICY "tags_update_admin"
ON tags FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

DROP POLICY IF EXISTS "tags_delete_admin" ON tags;
CREATE POLICY "tags_delete_admin"
ON tags FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- =============================================
-- 4. CREATE POST_TAGS JUNCTION TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS post_tags (
    post_id BIGINT REFERENCES posts(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (post_id, tag_id)
);

-- Enable RLS for post_tags
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;

-- Anyone can view tag associations
DROP POLICY IF EXISTS "post_tags_select_public" ON post_tags;
CREATE POLICY "post_tags_select_public"
ON post_tags FOR SELECT
TO public
USING (true);

-- Authors can add tags to their own posts
DROP POLICY IF EXISTS "post_tags_insert_author" ON post_tags;
CREATE POLICY "post_tags_insert_author"
ON post_tags FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM posts 
    WHERE posts.id = post_tags.post_id 
    AND posts.author_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'editor')
  )
);

-- Authors can remove tags from their own posts
DROP POLICY IF EXISTS "post_tags_delete_author" ON post_tags;
CREATE POLICY "post_tags_delete_author"
ON post_tags FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM posts 
    WHERE posts.id = post_tags.post_id 
    AND posts.author_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'editor')
  )
);

-- =============================================
-- 5. ADD FOREIGN KEY CONSTRAINTS
-- =============================================

-- Add category foreign key if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_posts_category_id'
  ) THEN
    ALTER TABLE posts 
    ADD CONSTRAINT fk_posts_category_id 
    FOREIGN KEY (category_id) 
    REFERENCES categories(id) 
    ON DELETE SET NULL;
  END IF;
END $$;

-- =============================================
-- 6. CREATE INDEXES FOR PERFORMANCE
-- =============================================

-- Posts table indexes
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_at ON posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_visibility ON posts(visibility);
CREATE INDEX IF NOT EXISTS idx_posts_seo_score ON posts(seo_score) WHERE seo_score IS NOT NULL;

-- Categories table indexes
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON categories(display_order);

-- Tags table indexes
CREATE INDEX IF NOT EXISTS idx_tags_slug ON tags(slug);
CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name);

-- Post_tags table indexes
CREATE INDEX IF NOT EXISTS idx_post_tags_post_id ON post_tags(post_id);
CREATE INDEX IF NOT EXISTS idx_post_tags_tag_id ON post_tags(tag_id);

-- =============================================
-- 7. INSERT DEFAULT CATEGORIES
-- =============================================

-- Insert main categories
INSERT INTO categories (name, slug, description, display_order) VALUES
  ('Technology', 'technology', 'Tech articles, tutorials, and industry insights', 1),
  ('Business', 'business', 'Business strategies, entrepreneurship, and growth', 2),
  ('Lifestyle', 'lifestyle', 'Lifestyle, wellness, and personal development', 3),
  ('Tutorial', 'tutorial', 'Step-by-step guides and how-to articles', 4),
  ('News', 'news', 'Latest news and updates', 5),
  ('Opinion', 'opinion', 'Opinion pieces and thought leadership', 6)
ON CONFLICT (slug) DO NOTHING;

-- Insert subcategories for Technology (get parent_id first)
DO $$
DECLARE
  tech_id UUID;
BEGIN
  SELECT id INTO tech_id FROM categories WHERE slug = 'technology';
  
  IF tech_id IS NOT NULL THEN
    INSERT INTO categories (name, slug, description, parent_id, display_order) VALUES
      ('Web Development', 'web-development', 'Frontend, backend, and full-stack development', tech_id, 1),
      ('Mobile Development', 'mobile-development', 'iOS, Android, and cross-platform apps', tech_id, 2),
      ('DevOps', 'devops', 'Infrastructure, deployment, and automation', tech_id, 3),
      ('AI & Machine Learning', 'ai-machine-learning', 'Artificial intelligence and ML topics', tech_id, 4)
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END $$;

-- =============================================
-- 8. ADD COLUMN COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON COLUMN posts.meta_description IS 'SEO meta description (150-160 chars optimal)';
COMMENT ON COLUMN posts.focus_keyword IS 'Primary SEO keyword for the post';
COMMENT ON COLUMN posts.featured_image_alt IS 'Alt text for featured image (SEO)';
COMMENT ON COLUMN posts.og_title IS 'Open Graph title for social media (70 chars max)';
COMMENT ON COLUMN posts.og_description IS 'Open Graph description for social media (200 chars max)';
COMMENT ON COLUMN posts.og_image_url IS 'Open Graph image URL (can be auto-generated via Cloudinary)';
COMMENT ON COLUMN posts.scheduled_at IS 'Scheduled publication date/time (auto-publish when reached)';
COMMENT ON COLUMN posts.visibility IS 'Post visibility: public, private, or password';
COMMENT ON COLUMN posts.password IS 'Password for password-protected posts';
COMMENT ON COLUMN posts.category_id IS 'Category assignment (hierarchical)';
COMMENT ON COLUMN posts.canonical_url IS 'Canonical URL for duplicate content management';
COMMENT ON COLUMN posts.enable_comments IS 'Whether comments are enabled for this post';
COMMENT ON COLUMN posts.enable_toc IS 'Whether table of contents is enabled (for long posts)';
COMMENT ON COLUMN posts.seo_score IS 'AI-calculated SEO quality score (0-100)';
COMMENT ON COLUMN posts.readability_score IS 'AI-calculated readability score (0-100)';

COMMENT ON TABLE categories IS 'Hierarchical content categories (max 2 levels deep)';
COMMENT ON TABLE tags IS 'Non-hierarchical content tags for organization';
COMMENT ON TABLE post_tags IS 'Many-to-many relationship between posts and tags';

-- =============================================
-- 9. CREATE HELPER FUNCTIONS
-- =============================================

-- Function to get category breadcrumb path
CREATE OR REPLACE FUNCTION get_category_path(cat_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  result TEXT := '';
  current_name TEXT;
  parent_uuid UUID;
BEGIN
  -- Get current category
  SELECT name, parent_id INTO current_name, parent_uuid
  FROM categories WHERE id = cat_id;
  
  IF current_name IS NULL THEN
    RETURN NULL;
  END IF;
  
  result := current_name;
  
  -- Add parent if exists
  IF parent_uuid IS NOT NULL THEN
    SELECT name INTO current_name FROM categories WHERE id = parent_uuid;
    IF current_name IS NOT NULL THEN
      result := current_name || ' > ' || result;
    END IF;
  END IF;
  
  RETURN result;
END;
$$;

COMMENT ON FUNCTION get_category_path IS 'Returns breadcrumb path for a category (e.g., "Technology > Web Development")';

-- Function to check if post is ready to auto-publish
CREATE OR REPLACE FUNCTION is_post_ready_to_publish(post_id BIGINT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT 
    scheduled_at IS NOT NULL 
    AND scheduled_at <= NOW() 
    AND published = false
  FROM posts 
  WHERE id = post_id;
$$;

COMMENT ON FUNCTION is_post_ready_to_publish IS 'Checks if a scheduled post is ready to be auto-published';

-- =============================================
-- 10. VERIFICATION
-- =============================================

DO $$
DECLARE
  new_cols_count INTEGER;
  categories_count INTEGER;
  tags_count INTEGER;
BEGIN
  -- Count new columns added to posts table
  SELECT COUNT(*) INTO new_cols_count
  FROM information_schema.columns
  WHERE table_name = 'posts'
  AND column_name IN (
    'meta_description', 'focus_keyword', 'featured_image_alt',
    'og_title', 'og_description', 'og_image_url', 'twitter_card_type',
    'scheduled_at', 'visibility', 'password', 'category_id', 'canonical_url',
    'enable_comments', 'enable_toc', 'seo_score', 'readability_score'
  );
  
  -- Count categories
  SELECT COUNT(*) INTO categories_count FROM categories;
  
  -- Count tables
  SELECT COUNT(*) INTO tags_count
  FROM information_schema.tables
  WHERE table_name IN ('categories', 'tags', 'post_tags');
  
  RAISE NOTICE '================================================';
  RAISE NOTICE 'ENHANCED POSTS SCHEMA MIGRATION COMPLETE';
  RAISE NOTICE '================================================';
  RAISE NOTICE '✓ New columns added to posts table: %', new_cols_count;
  RAISE NOTICE '✓ Default categories inserted: %', categories_count;
  RAISE NOTICE '✓ New tables created: % (categories, tags, post_tags)', tags_count;
  RAISE NOTICE '================================================';
  
  IF new_cols_count < 15 THEN
    RAISE WARNING '⚠ Not all columns were added. Expected 15, got %', new_cols_count;
  END IF;
END $$;

-- =============================================
-- ROLLBACK SCRIPT (for reference, do not run)
-- =============================================

/*
-- To rollback this migration, run:

-- Drop functions
DROP FUNCTION IF EXISTS is_post_ready_to_publish(BIGINT);
DROP FUNCTION IF EXISTS get_category_path(UUID);

-- Drop indexes
DROP INDEX IF EXISTS idx_post_tags_tag_id;
DROP INDEX IF EXISTS idx_post_tags_post_id;
DROP INDEX IF EXISTS idx_tags_name;
DROP INDEX IF EXISTS idx_tags_slug;
DROP INDEX IF EXISTS idx_categories_display_order;
DROP INDEX IF EXISTS idx_categories_parent_id;
DROP INDEX IF EXISTS idx_categories_slug;
DROP INDEX IF EXISTS idx_posts_seo_score;
DROP INDEX IF EXISTS idx_posts_visibility;
DROP INDEX IF EXISTS idx_posts_scheduled_at;
DROP INDEX IF EXISTS idx_posts_category_id;

-- Drop tables (CASCADE will drop foreign keys)
DROP TABLE IF EXISTS post_tags CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

-- Remove foreign key constraint
ALTER TABLE posts DROP CONSTRAINT IF EXISTS fk_posts_category_id;

-- Remove columns from posts table
ALTER TABLE posts DROP COLUMN IF EXISTS readability_score;
ALTER TABLE posts DROP COLUMN IF EXISTS seo_score;
ALTER TABLE posts DROP COLUMN IF EXISTS enable_toc;
ALTER TABLE posts DROP COLUMN IF EXISTS enable_comments;
ALTER TABLE posts DROP COLUMN IF EXISTS canonical_url;
ALTER TABLE posts DROP COLUMN IF EXISTS category_id;
ALTER TABLE posts DROP COLUMN IF EXISTS password;
ALTER TABLE posts DROP COLUMN IF EXISTS visibility;
ALTER TABLE posts DROP COLUMN IF EXISTS scheduled_at;
ALTER TABLE posts DROP COLUMN IF EXISTS twitter_card_type;
ALTER TABLE posts DROP COLUMN IF EXISTS og_image_url;
ALTER TABLE posts DROP COLUMN IF EXISTS og_description;
ALTER TABLE posts DROP COLUMN IF EXISTS og_title;
ALTER TABLE posts DROP COLUMN IF EXISTS featured_image_alt;
ALTER TABLE posts DROP COLUMN IF EXISTS focus_keyword;
ALTER TABLE posts DROP COLUMN IF EXISTS meta_description;
*/
