# OG Image Templates

This directory contains base templates for Open Graph image generation.

## Available Templates

### 1. Modern Blue (`modern-blue.jpg`)

- Deep blue to light blue diagonal gradient
- Professional and trustworthy
- Best for: Technology, Business, Corporate content

### 2. Sunset (`sunset.jpg`)

- Coral to pink horizontal gradient
- Warm and inviting
- Best for: Lifestyle, Travel, Creative content

### 3. Forest (`forest.jpg`)

- Dark green to light green vertical gradient
- Natural and calming
- Best for: Environment, Health, Wellness content

### 4. Purple Dream (`purple-dream.jpg`)

- Deep purple to light purple diagonal gradient
- Creative and modern
- Best for: Design, Art, Innovation content

### 5. Ocean (`ocean.jpg`)

- Deep ocean to sky blue vertical gradient
- Fresh and clean
- Best for: Travel, Water sports, Marine content

### 6. Dark Professional (`dark-pro.jpg`)

- Solid dark gray
- Sleek and modern
- Best for: Tech, Development, Professional content

### 7. Clean White (`clean-white.jpg`)

- Solid off-white
- Minimal and elegant
- Best for: Minimalist, Clean design content

### 8. Tech Grid (`tech-grid.jpg`)

- Dark background with subtle grid pattern
- Technical and structured
- Best for: Programming, Engineering, Tech content

### 9. Warm (`warm.jpg`)

- Orange to yellow horizontal gradient
- Energetic and positive
- Best for: Motivation, Energy, Positive content

### 10. Minimal Gray (`minimal-gray.jpg`)

- Dark gray to light gray diagonal gradient
- Neutral and versatile
- Best for: Any content type, default option

## How It Works

When generating OG images:

1. **With Featured Image**: The post's featured image is used as the background
   - A dark overlay (40% opacity) is added for text contrast
   - Title, author, and category are overlaid on top

2. **Without Featured Image**: A template is used as the background
   - Choose from the templates above
   - Same overlays are applied

## Creating Templates

To generate these templates:

```bash
cd backend
python create_og_templates.py
```

This will create all 10 templates in the `og_templates/` directory.

## Uploading to Cloudinary

### Option 1: Via API (Recommended)

Use the upload endpoint with admin credentials:

```bash
POST /api/og-images/upload-template
Content-Type: multipart/form-data

file: <template_file>
template_name: "modern-blue"
```

### Option 2: Manual Upload

1. Go to your Cloudinary dashboard
2. Create a folder called `og-templates`
3. Upload the template images
4. Note the public IDs (e.g., `og-templates/modern-blue`)

## Usage Example

```python
# With featured image (recommended)
{
    "title": "Complete Guide to React Hooks",
    "featured_image_url": "https://example.com/post-image.jpg",
    "author_name": "John Doe",
    "category": "Technology"
}

# Without featured image (uses template)
{
    "title": "Complete Guide to React Hooks",
    "template": "modern-blue",
    "author_name": "John Doe",
    "category": "Technology"
}
```

## Customization

To create custom templates:

1. Create a 1200x630px image
2. Use solid colors or gradients
3. Avoid adding text (it will be overlaid dynamically)
4. Keep designs simple for better text readability
5. Upload using the API or Cloudinary dashboard

## Template Guidelines

- **Dimensions**: 1200x630px (OG image standard)
- **Format**: JPG (best compression for gradients)
- **Colors**: Use colors that contrast well with white text
- **Patterns**: Keep subtle to not distract from text
- **File Size**: Keep under 500KB for fast loading
