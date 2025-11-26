# Enhanced Blog Editor - Complete Documentation

**Version**: 1.0  
**Last Updated**: 2025-11-26

---

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Backend API](#backend-api)
4. [Frontend Components](#frontend-components)
5. [Keyboard Navigation](#keyboard-navigation)
6. [SEO Features](#seo-features)
7. [Usage Examples](#usage-examples)

---

## Overview

The Enhanced Blog Editor is a professional, SEO-focused content creation system with:

- **17 new metadata fields** for comprehensive SEO optimization
- **Hierarchical categories** (2 levels deep)
- **Tag system** with autocomplete and on-the-fly creation
- **Auto-slug generation** with manual override
- **Real-time SEO scoring** (0-100 scale)
- **Scheduled publishing** with visibility controls
- **Open Graph** metadata for social media

---

## Database Schema

### Posts Table - New Columns

```sql
-- SEO Fields
meta_description TEXT                    -- 150-160 chars optimal
focus_keyword VARCHAR(100)               -- Primary SEO keyword
seo_score INTEGER                        -- 0-100 AI-calculated score
readability_score INTEGER                -- 0-100 Flesch reading ease

-- Media & Images
featured_image_alt TEXT                  -- Alt text for accessibility/SEO
og_title VARCHAR(70)                     -- Open Graph title
og_description VARCHAR(200)              -- OG description
og_image_url TEXT                        -- Custom OG image URL
twitter_card_type VARCHAR(20)            -- Twitter card type

-- Publishing & Organization
scheduled_at TIMESTAMPTZ                 -- Auto-publish date/time
visibility VARCHAR(20)                   -- public|private|password
password VARCHAR(255)                    -- For password-protected posts
category_id UUID                         -- Foreign key to categories
canonical_url TEXT                       -- Canonical URL for SEO

-- Settings
enable_comments BOOLEAN DEFAULT true     -- Comments toggle
enable_toc BOOLEAN DEFAULT false         -- Table of contents toggle
```

### Categories Table (Hierarchical)

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_category_name_per_parent UNIQUE (name, parent_id)
);
```

**Key Features**:

- Max 2-level hierarchy (parent → child only)
- Unique names per parent level
- Cascade delete prevents orphans
- Display order for custom sorting

### Tags Table

```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NOT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE post_tags (
    post_id BIGINT REFERENCES posts(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (post_id, tag_id)
);
```

**Default Categories Inserted**:

- Technology (+ Web Development, Mobile Development, DevOps, AI & Machine Learning)
- Business
- Lifestyle
- Tutorial
- News
- Opinion

---

## Backend API

### Categories API (`/api/categories`)

**GET /api/categories**

```javascript
// Query params: include_subcategories (bool, default: true)
// Returns: Hierarchical category tree

[
  {
    id: "uuid",
    name: "Technology",
    slug: "technology",
    parent_id: null,
    children: [
      {
        id: "uuid",
        name: "Web Development",
        slug: "web-development",
        parent_id: "parent-uuid",
        children: [],
      },
    ],
  },
];
```

**POST /api/categories** (Admin/Editor)

```javascript
{
  "name": "New Category",
  "slug": "new-category",
  "description": "Category description",
  "parent_id": "uuid or null",
  "display_order": 0
}
```

**PUT /api/categories/{id}** (Admin/Editor)  
**DELETE /api/categories/{id}** (Admin only - validates no children)

---

### Tags API (`/api/tags`)

**GET /api/tags**

```javascript
// Query params: search (string), limit (int, default: 50)
// Returns: Filtered tag list

[{ id: "uuid", name: "React", slug: "react", created_at: "..." }];
```

**GET /api/tags/popular**

```javascript
// Query params: limit (int, default: 20)
// Returns: Tags sorted by usage count

[
  {
    id: "uuid",
    name: "JavaScript",
    slug: "javascript",
    post_count: 42,
  },
];
```

**POST /api/tags** (Author+)

```javascript
{
  "name": "TypeScript",
  "slug": "typescript"
}
```

---

### SEO Analysis (`backend/app/utils/seo.py`)

**Scoring Breakdown** (100 points total):

- **Title** (25 pts): Length (50-60 chars), keyword presence
- **Meta Description** (20 pts): Length (150-160 chars), keyword
- **Content** (30 pts): Word count (1000+), keyword density (0.5-2%), headings
- **Media** (15 pts): Featured image, alt text
- **Organization** (10 pts): Category, tags (3-5 recommended)

**Readability Score**: Flesch Reading Ease formula

- Analyzes sentence length & complexity
- Higher score = easier to read
- Target: 60-70 for general audience

---

## Frontend Components

### CategorySelector

**Location**: `frontend/src/components/Editor/CategorySelector.jsx`

**Props**:

```javascript
<CategorySelector
  value={categoryId}           // UUID or null
  onChange={(id) => {...}}     // Callback with selected ID
  className="..."              // Optional CSS classes
/>
```

**Features**:

- Hierarchical display with indent (— child, —— grandchild)
- Loading skeleton during fetch
- Error state with message
- Dark mode support
- Auto-fetches on mount

---

### TagSelector

**Location**: `frontend/src/components/Editor/TagSelector.jsx`

**Props**:

```javascript
<TagSelector
  value={[{id, name}, ...]}    // Array of tag objects
  onChange={(tags) => {...}}   // Callback with updated array
  maxTags={10}                 // Maximum tags allowed
  className="..."
/>
```

**Features**:

- **Autocomplete search** (2+ characters, 300ms debounce)
- **On-the-fly tag creation** (if not found)
- **Visual tag chips** with remove button
- **Keyboard navigation** (see below)
- **Click-outside** closes dropdown
- **Max limit enforcement** with warning
- Dark mode support

**Keyboard Shortcuts**:

- `Enter` - Add first suggestion or create new tag
- `Backspace` (empty input) - Remove last tag
- `Esc` - Close dropdown

---

### SlugInput

**Location**: `frontend/src/components/Editor/SlugInput.jsx`

**Props**:

```javascript
<SlugInput
  title="Post Title"           // Source for auto-generation
  value={slug}                 // Current slug value
  onChange={(slug) => {...}}   // Callback with sanitized slug
  postId={id}                  // For uniqueness check (optional)
  className="..."
/>
```

**Features**:

- **Auto-generation** from title (lowercase, hyphens, alphanumeric)
- **Manual override** - edit to customize
- **Regenerate button** - appears after manual edit
- **Real-time validation** (uniqueness check - placeholder)
- **URL preview** - shows full blog URL
- **Status indicators**:
  - 🔄 Spinner - Checking uniqueness
  - ✓ Green check - Slug is unique
  - ✗ Red X - Slug already exists
- 100 character length limit
- Dark mode support

**Auto-Generation Rules**:

```javascript
// "Hello World! 2025" → "hello-world-2025"
// "React.js & TypeScript" → "reactjs-typescript"
// "How to Build    Apps" → "how-to-build-apps"
```

---

## Keyboard Navigation

### Global Editor Shortcuts

| Shortcut               | Action              |
| ---------------------- | ------------------- |
| `Ctrl/Cmd + S`         | Save draft          |
| `Ctrl/Cmd + Shift + P` | Publish post        |
| `Ctrl/Cmd + K`         | Focus keyword input |

### TagSelector Shortcuts

| Shortcut        | Action                                   |
| --------------- | ---------------------------------------- |
| `Type 2+ chars` | Show autocomplete                        |
| `Enter`         | Add tag (first suggestion or create new) |
| `Backspace`     | Remove last tag (when input empty)       |
| `Esc`           | Close dropdown                           |
| `Click outside` | Close dropdown                           |

### SlugInput Shortcuts

| Action        | Trigger                                  |
| ------------- | ---------------------------------------- |
| Auto-generate | On title change (if not manually edited) |
| Manual mode   | Any keystroke in slug field              |
| Regenerate    | Click "Regenerate from title" button     |

---

## SEO Features

### Real-Time SEO Analysis

The editor provides instant feedback on content quality:

**Title Optimization**:

- ✅ 50-60 characters = 15 points
- ✅ Contains focus keyword = +10 points
- ⚠️ Too short/long = 5-10 points
- ❌ Missing = suggestions shown

**Meta Description**:

- ✅ 150-160 characters = 15 points
- ✅ Contains focus keyword = +5 points
- ⚠️ Close to optimal = 10 points

**Content Quality**:

- ✅ 1000+ words = 15 points
- ✅ Keyword density 0.5-2% = 10 points
- ✅ 2+ H2 headings = 5 points
- ⚠️ Less content = proportional scoring

**Media**:

- ✅ Featured image = 10 points
- ✅ Alt text present = +5 points
- ❌ Missing = 0 points

**Organization**:

- ✅ Category assigned = 5 points
- ✅ 1+ tags = 5 points
- ⚠️ 10+ tags = warning (too many)

### SEO Suggestions

Actionable feedback is generated based on analysis:

- "Title is 45 chars. Aim for 50-60 characters for better SEO."
- "Include focus keyword 'React Hooks' in the title."
- "Add a meta description (150-160 chars) to improve click-through rates."
- "Content is short (342 words). Aim for at least 300 words, ideally 1000+."
- "Add alt text to featured image for better SEO and accessibility."
- "Add 3-5 relevant tags to improve discoverability."

---

## Usage Examples

### Basic Post Creation

```javascript
import CategorySelector from "./components/Editor/CategorySelector";
import TagSelector from "./components/Editor/TagSelector";
import SlugInput from "./components/Editor/SlugInput";

function EnhancedEditor() {
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    categoryId: null,
    tags: [],
    metaDescription: "",
    focusKeyword: "",
  });

  return (
    <form>
      <input
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        placeholder="Post Title"
      />

      <SlugInput
        title={formData.title}
        value={formData.slug}
        onChange={(slug) => setFormData({ ...formData, slug })}
      />

      <CategorySelector
        value={formData.categoryId}
        onChange={(id) => setFormData({ ...formData, categoryId: id })}
      />

      <TagSelector
        value={formData.tags}
        onChange={(tags) => setFormData({ ...formData, tags })}
        maxTags={8}
      />
    </form>
  );
}
```

### Programmatic Tag Addition

```javascript
import { tagsApi } from "../api/categories-tags";

// Search for existing tags
const results = await tagsApi.getAll("react", 10);

// Create new tag
const newTag = await tagsApi.create({
  name: "Next.js",
  slug: "nextjs",
});

// Get popular tags
const popular = await tagsApi.getPopular(20);
```

### SEO Analysis

```javascript
import { analyze_seo } from "../api/seo"; // Backend utility

const result = await analyze_seo({
  title: "Complete Guide to React Hooks",
  content: "...",
  meta_description: "Learn React Hooks...",
  focus_keyword: "React Hooks",
  featured_image_url: "...",
  featured_image_alt: "React Hooks diagram",
  category_id: "uuid",
  tag_ids: ["uuid1", "uuid2"],
});

console.log(result.seo_score); // 85
console.log(result.suggestions); // ["Add more content...", ...]
```

---

## Best Practices

### Content Organization

1. **Categories**: Use for broad topics (Technology, Business, etc.)
2. **Tags**: Use for specific keywords (React, TypeScript, API, etc.)
3. **Limit tags**: 3-5 per post is optimal for SEO

### SEO Optimization

1. **Title**: 50-60 characters, include focus keyword
2. **Meta Description**: 150-160 characters, compelling CTA
3. **Content**: Aim for 1000+ words for better ranking
4. **Headings**: Use H2/H3 for structure
5. **Images**: Always include alt text
6. **Keywords**: 0.5-2% density (avoid stuffing)

### Slug Guidelines

1. Keep it short and descriptive
2. Use hyphens, not underscores
3. Lowercase only
4. Remove special characters
5. Match title intent

---

## Troubleshooting

### Slug Already Exists

**Problem**: Red X icon, "This slug is already in use"  
**Solution**: Edit slug manually or modify title slightly and regenerate

### Tags Not Loading

**Problem**: Autocomplete doesn't show results  
**Solution**: Type at least 2 characters, check network connection

### Category Not Saving

**Problem**: Category selection not persisting  
**Solution**: Ensure you have Author+ role, check backend logs

### SEO Score Low

**Problem**: Score below 60  
**Solution**: Review suggestions list, address each point systematically

---

## API Authentication

All write operations require authentication:

```javascript
// Automatic in components using supabase.auth.getSession()
const { data: { session } } = await supabase.auth.getSession();

// Headers automatically added by apiFetch utility
headers: {
  'Authorization': `Bearer ${session.access_token}`
}
```

**Permissions**:

- **Viewer**: Read-only
- **Author**: Create posts, tags
- **Editor**: + Manage categories
- **Admin**: + Delete anything, manage users

---

## Performance Considerations

- **Debouncing**: Tag search debounced at 300ms
- **Lazy Loading**: Categories fetched once on mount, cached
- **Optimistic UI**: Tag chips appear immediately, sync in background
- **Skeleton States**: Loading states for better UX

---

## Future Enhancements

Planned but not yet implemented:

- [ ] AI-powered meta description generation
- [ ] Cloudinary OG image auto-generation
- [ ] Scheduled publishing cron job
- [ ] WYSIWYG editor toggle (alongside Markdown)
- [ ] Real-time collaboration
- [ ] Version history & drafts

---

## Support

For issues or questions:

- Check backend logs: `uv run uvicorn app.main:app --reload`
- Check browser console for client errors
- Verify database migration applied: `supabase db push`
- Test API endpoints: `http://localhost:8000/docs`
