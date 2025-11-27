-- =============================================
-- SLUG AUTO-GENERATION FOR CATEGORIES AND TAGS
-- =============================================
-- Version: 20251201000000
-- Description: Adds automatic slug generation for categories and tags
-- Created: 2025-12-01

-- =============================================
-- 1. SLUG GENERATOR FOR CATEGORIES
-- =============================================

CREATE OR REPLACE FUNCTION generate_category_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 1;
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := lower(trim(regexp_replace(NEW.name, '[^a-zA-Z0-9\s-]', '', 'g')));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := regexp_replace(base_slug, '-+', '-', 'g');
    base_slug := regexp_replace(base_slug, '^-+|-+$', '', 'g');
    
    final_slug := base_slug;
    WHILE EXISTS (
      SELECT 1 FROM categories 
      WHERE slug = final_slug 
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;

    NEW.slug := final_slug;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION generate_category_slug IS 'Auto-generates URL-friendly slug from category name if not provided';

-- =============================================
-- 2. SLUG GENERATOR FOR TAGS
-- =============================================

CREATE OR REPLACE FUNCTION generate_tag_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 1;
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := lower(trim(regexp_replace(NEW.name, '[^a-zA-Z0-9\s-]', '', 'g')));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := regexp_replace(base_slug, '-+', '-', 'g');
    base_slug := regexp_replace(base_slug, '^-+|-+$', '', 'g');
    
    final_slug := base_slug;
    WHILE EXISTS (
      SELECT 1 FROM tags
      WHERE slug = final_slug
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;

    NEW.slug := final_slug;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION generate_tag_slug IS 'Auto-generates URL-friendly slug from tag name if not provided';

-- =============================================
-- 3. CREATE TRIGGERS
-- =============================================

DROP TRIGGER IF EXISTS trigger_generate_category_slug ON categories;
CREATE TRIGGER trigger_generate_category_slug
  BEFORE INSERT OR UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION generate_category_slug();

DROP TRIGGER IF EXISTS trigger_generate_tag_slug ON tags;
CREATE TRIGGER trigger_generate_tag_slug
  BEFORE INSERT OR UPDATE ON tags
  FOR EACH ROW
  EXECUTE FUNCTION generate_tag_slug();

-- =============================================
-- 4. VERIFICATION
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '================================================';
  RAISE NOTICE 'SLUG AUTO-GENERATION TRIGGERS INSTALLED';
  RAISE NOTICE '================================================';
  RAISE NOTICE '✓ Category slug auto-generation enabled';
  RAISE NOTICE '✓ Tag slug auto-generation enabled';
  RAISE NOTICE '';
  RAISE NOTICE 'Usage:';
  RAISE NOTICE '  - Leave slug empty when creating categories/tags';
  RAISE NOTICE '  - Slug will be auto-generated from name';
  RAISE NOTICE '  - Provide custom slug to override auto-generation';
  RAISE NOTICE '================================================';
END $$;
