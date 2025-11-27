# OG Image Visual Guide

## How It Works

### Scenario 1: Post WITH Featured Image ✨ (Recommended)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│         [Post's Featured/Cover Image]                   │
│              (1200x630px)                               │
│                                                         │
│         ┌─────────────────────────────┐                │
│         │  Dark Overlay (40% opacity) │                │
│         │                             │                │
│         │  ┌──────────┐               │                │
│         │  │ CATEGORY │  (top-left)   │                │
│         │  └──────────┘               │                │
│         │                             │                │
│         │     Your Post Title         │                │
│         │     (centered, large)       │                │
│         │                             │                │
│         │  👤 By Author Name          │                │
│         │     (bottom-left)           │                │
│         └─────────────────────────────┘                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Example:**

- Input: `featured_image_url: "https://example.com/react-tutorial.jpg"`
- Result: React tutorial image with "Complete Guide to React" overlaid

### Scenario 2: Post WITHOUT Featured Image (Fallback)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│         [Gradient Template Background]                  │
│         (e.g., modern-blue gradient)                    │
│                                                         │
│         ┌─────────────────────────────┐                │
│         │  Dark Overlay (40% opacity) │                │
│         │                             │                │
│         │  ┌──────────┐               │                │
│         │  │ CATEGORY │  (top-left)   │                │
│         │  └──────────┘               │                │
│         │                             │                │
│         │     Your Post Title         │                │
│         │     (centered, large)       │                │
│         │                             │                │
│         │  👤 By Author Name          │                │
│         │     (bottom-left)           │                │
│         └─────────────────────────────┘                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Example:**

- Input: `template: "modern-blue"`
- Result: Blue gradient with text overlays

## Template Previews

### 1. modern-blue

```
┌─────────────────────────────────────┐
│ Deep Blue (top-left)                │
│                                     │
│         Professional                │
│         & Trustworthy               │
│                                     │
│                Light Blue (bottom)  │
└─────────────────────────────────────┘
```

**Best for:** Technology, Business, Corporate

### 2. sunset

```
┌─────────────────────────────────────┐
│ Coral (left)                        │
│                                     │
│         Warm &                      │
│         Inviting                    │
│                                     │
│                      Pink (right)   │
└─────────────────────────────────────┘
```

**Best for:** Lifestyle, Travel, Creative

### 3. forest

```
┌─────────────────────────────────────┐
│ Dark Green (top)                    │
│                                     │
│         Natural &                   │
│         Calming                     │
│                                     │
│                Light Green (bottom) │
└─────────────────────────────────────┘
```

**Best for:** Environment, Health, Wellness

### 4. purple-dream

```
┌─────────────────────────────────────┐
│ Deep Purple (top-left)              │
│                                     │
│         Creative &                  │
│         Modern                      │
│                                     │
│            Light Purple (bottom)    │
└─────────────────────────────────────┘
```

**Best for:** Design, Art, Innovation

### 5. ocean

```
┌─────────────────────────────────────┐
│ Deep Ocean Blue (top)               │
│                                     │
│         Fresh &                     │
│         Clean                       │
│                                     │
│                Sky Blue (bottom)    │
└─────────────────────────────────────┘
```

**Best for:** Travel, Water sports, Marine

### 6. dark-pro

```
┌─────────────────────────────────────┐
│                                     │
│         Dark Gray                   │
│         (Solid)                     │
│                                     │
│         Sleek & Modern              │
│                                     │
└─────────────────────────────────────┘
```

**Best for:** Tech, Development, Professional

### 7. clean-white

```
┌─────────────────────────────────────┐
│                                     │
│         Off-White                   │
│         (Solid)                     │
│                                     │
│         Minimal & Elegant           │
│                                     │
└─────────────────────────────────────┘
```

**Best for:** Minimalist, Clean design

### 8. tech-grid

```
┌─────────────────────────────────────┐
│ ┌───┬───┬───┬───┬───┐               │
│ │   │   │   │   │   │               │
│ ├───┼───┼───┼───┼───┤               │
│ │   │   │   │   │   │               │
│ ├───┼───┼───┼───┼───┤               │
│ │   │   │   │   │   │               │
│ └───┴───┴───┴───┴───┘               │
└─────────────────────────────────────┘
```

**Best for:** Programming, Engineering, Tech

### 9. warm

```
┌─────────────────────────────────────┐
│ Orange (left)                       │
│                                     │
│         Energetic &                 │
│         Positive                    │
│                                     │
│                     Yellow (right)  │
└─────────────────────────────────────┘
```

**Best for:** Motivation, Energy, Positive

### 10. minimal-gray

```
┌─────────────────────────────────────┐
│ Dark Gray (top-left)                │
│                                     │
│         Neutral &                   │
│         Versatile                   │
│                                     │
│              Light Gray (bottom)    │
└─────────────────────────────────────┘
```

**Best for:** Any content type, Default

## Text Overlay Details

### Category Badge

- **Position:** Top-left corner
- **Style:** White text on colored background
- **Size:** 24px, bold, uppercase
- **Max length:** 15 characters

### Title

- **Position:** Center-top
- **Style:** White text, bold
- **Size:** 60px
- **Max width:** 1000px
- **Max length:** 60 characters (recommended)

### Author Info

- **Position:** Bottom-left
- **Avatar:** 60x60px, circular
- **Name:** 30px, white text
- **Format:** "By [Author Name]"

## Comparison

### Old System (Logo-based)

```
❌ Same logo on every post
❌ Generic appearance
❌ Less engaging
❌ Doesn't represent content
```

### New System (Featured Image)

```
✅ Unique image per post
✅ Content-specific
✅ More engaging
✅ Better click-through rates
✅ Professional fallback templates
```

## Real-World Examples

### Tech Blog Post

```json
{
  "title": "10 React Performance Tips",
  "featured_image_url": "https://example.com/react-code.jpg",
  "category": "React",
  "author_name": "Sarah Dev"
}
```

→ Shows actual React code screenshot with overlays

### Travel Blog Post

```json
{
  "title": "Hidden Gems in Tokyo",
  "featured_image_url": "https://example.com/tokyo-street.jpg",
  "category": "Travel",
  "author_name": "Mike Explorer"
}
```

→ Shows Tokyo street photo with overlays

### Post Without Image

```json
{
  "title": "Getting Started with Python",
  "template": "tech-grid",
  "category": "Python",
  "author_name": "Alex Coder"
}
```

→ Shows tech-grid template with overlays

## Tips for Best Results

### For Featured Images

1. **Use high-quality images** (at least 1200x630px)
2. **Avoid busy images** (text overlay needs to be readable)
3. **Center important elements** (edges may be cropped)
4. **Test contrast** (dark overlay helps but not always enough)

### For Templates

1. **Match content type** (tech-grid for coding, sunset for lifestyle)
2. **Consider brand colors** (choose templates that match)
3. **Use consistently** (same template for similar content)

### For Text

1. **Keep titles short** (40-60 characters ideal)
2. **Use clear categories** (one word is best)
3. **Include author** (adds credibility)

## Social Media Display

### Facebook

- Shows full 1200x630 image
- Title and description below
- Best engagement with featured images

### Twitter

- Shows 1200x628 (slightly cropped)
- Title overlaid on some clients
- Featured images perform better

### LinkedIn

- Shows 1200x627
- Professional templates work well
- Author info adds credibility

### WhatsApp/Telegram

- Shows smaller preview
- Title must be readable
- High contrast important
