# Slug Auto-Generation Migration

## What This Does

Adds database triggers to automatically generate URL-friendly slugs for categories and tags, just like posts already have.

## Features

- **Auto-generates slugs** from names if not provided
- **Ensures uniqueness** by appending numbers if needed (e.g., `tech-1`, `tech-2`)
- **Allows custom slugs** - provide your own to override auto-generation
- **Updates timestamps** for categories automatically

## How It Works

### Before (Manual Slug Required)

```json
{
  "name": "Technology",
  "slug": "technology"  // ❌ Required - error if missing
}
```

### After (Auto-Generated)

```json
{
  "name": "Technology"
  // ✅ Slug auto-generated as "technology"
}
```

### Custom Slug (Still Supported)

```json
{
  "name": "Technology",
  "slug": "tech"  // ✅ Uses custom slug "tech"
}
```

## Examples

### Category Examples

```sql
-- Auto-generated slug
INSERT INTO categories (name) VALUES ('Web Development');
-- Result: slug = 'web-development'

-- Custom slug
INSERT INTO categories (name, slug) VALUES ('Web Development', 'webdev');
-- Result: slug = 'webdev'

-- Duplicate handling
INSERT INTO categories (name) VALUES ('Technology');
INSERT INTO categories (name) VALUES ('Technology');
-- Result: slug = 'technology' and 'technology-1'
```

### Tag Examples

```sql
-- Auto-generated slug
INSERT INTO tags (name) VALUES ('JavaScript');
-- Result: slug = 'javascript'

-- Special characters removed
INSERT INTO tags (name) VALUES ('C++ Programming');
-- Result: slug = 'c-programming'

-- Multiple spaces handled
INSERT INTO tags (name) VALUES ('React   Hooks');
-- Result: slug = 'react-hooks'
```

## Applying the Migration

### Option 1: Supabase Dashboard

1. Go to SQL Editor in Supabase Dashboard
2. Copy the contents of `20251201000000_add_slug_triggers.sql`
3. Run the SQL
4. Check for success message

### Option 2: Supabase CLI

```bash
cd frontend
supabase db push
```

### Option 3: Manual SQL

```bash
psql -h your-db-host -U postgres -d postgres -f 20251201000000_add_slug_triggers.sql
```

## Verification

After applying, test with:

```sql
-- Test category slug generation
INSERT INTO categories (name) VALUES ('Test Category');
SELECT name, slug FROM categories WHERE name = 'Test Category';
-- Should show: name='Test Category', slug='test-category'

-- Test tag slug generation
INSERT INTO tags (name) VALUES ('Test Tag');
SELECT name, slug FROM tags WHERE name = 'Test Tag';
-- Should show: name='Test Tag', slug='test-tag'

-- Clean up test data
DELETE FROM categories WHERE name = 'Test Category';
DELETE FROM tags WHERE name = 'Test Tag';
```

## Frontend Changes

The frontend has been updated to:

- Make slug field optional
- Show real-time preview as you type
- Allow manual override of auto-generated slug
- Send empty slug to let database generate it

## Rollback

If you need to rollback:

```sql
DROP TRIGGER IF EXISTS trigger_generate_tag_slug ON tags;
DROP TRIGGER IF EXISTS trigger_generate_category_slug ON categories;
DROP FUNCTION IF EXISTS generate_tag_slug();
DROP FUNCTION IF EXISTS generate_category_slug();
```

## Benefits

✅ **Consistency** - Same slug generation logic as posts
✅ **Simplicity** - No need to manually create slugs
✅ **Flexibility** - Can still provide custom slugs
✅ **Uniqueness** - Automatically handles duplicates
✅ **Clean URLs** - Removes special characters, handles spaces
