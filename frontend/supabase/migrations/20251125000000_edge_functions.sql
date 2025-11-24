-- Edge functions for post automation
-- These functions will be called automatically via triggers

-- Function to generate URL-friendly slug from title
CREATE OR REPLACE FUNCTION generate_slug_from_title()
RETURNS TRIGGER AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 1;
BEGIN
  -- Only generate if slug is null or empty
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    -- Convert title to lowercase, replace spaces and special chars
    base_slug := lower(trim(regexp_replace(NEW.title, '[^a-zA-Z0-9\s-]', '', 'g')));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := regexp_replace(base_slug, '-+', '-', 'g');
    
    -- Ensure uniqueness
    final_slug := base_slug;
    WHILE EXISTS (SELECT 1 FROM posts WHERE slug = final_slug AND id != COALESCE(NEW.id, 0)) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;
    
    NEW.slug := final_slug;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate reading time based on word count
CREATE OR REPLACE FUNCTION calculate_reading_time()
RETURNS TRIGGER AS $$
DECLARE
  word_count integer;
  words_per_minute integer := 200;
BEGIN
  -- Count words in content (approximate)
  word_count := array_length(regexp_split_to_array(NEW.content, '\s+'), 1);
  
  -- Calculate reading time in minutes (minimum 1 minute)
  NEW.reading_time := GREATEST(1, CEIL(word_count::decimal / words_per_minute));
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to generate excerpt from content
CREATE OR REPLACE FUNCTION generate_excerpt()
RETURNS TRIGGER AS $$
DECLARE
  clean_content text;
  excerpt_length integer := 160;
BEGIN
  -- Only generate if excerpt is null or empty
  IF NEW.excerpt IS NULL OR NEW.excerpt = '' THEN
    -- Remove markdown syntax for cleaner excerpt
    clean_content := regexp_replace(NEW.content, '[#*`_\[\]()]', '', 'g');
    clean_content := regexp_replace(clean_content, '\n+', ' ', 'g');
    clean_content := trim(clean_content);
    
    -- Take first 160 characters and ensure it ends at a word boundary
    IF length(clean_content) > excerpt_length THEN
      NEW.excerpt := substring(clean_content, 1, excerpt_length);
      NEW.excerpt := substring(NEW.excerpt, 1, length(NEW.excerpt) - position(' ' in reverse(NEW.excerpt)));
      NEW.excerpt := NEW.excerpt || '...';
    ELSE
      NEW.excerpt := clean_content;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to call edge functions automatically
DROP TRIGGER IF EXISTS trigger_generate_slug ON posts;
CREATE TRIGGER trigger_generate_slug
  BEFORE INSERT OR UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION generate_slug_from_title();

DROP TRIGGER IF EXISTS trigger_calculate_reading_time ON posts;
CREATE TRIGGER trigger_calculate_reading_time
  BEFORE INSERT OR UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION calculate_reading_time();

DROP TRIGGER IF EXISTS trigger_generate_excerpt ON posts;
CREATE TRIGGER trigger_generate_excerpt
  BEFORE INSERT OR UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION generate_excerpt();
