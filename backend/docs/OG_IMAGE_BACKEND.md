# OG Image Generation Backend - Implementation Guide

## Overview

This backend implementation provides API endpoints for generating dynamic Open Graph (OG) images using Cloudinary's transformation API. The system supports text overlays, author avatars, category badges, and brand logos.

## Architecture

### Components Implemented

#### 1. Configuration (`app/config.py`)

Added Cloudinary settings to the Settings class:

```python
CLOUDINARY_CLOUD_NAME: str | None = None
CLOUDINARY_API_KEY: str | None = None
CLOUDINARY_API_SECRET: str | None = None
CLOUDINARY_BASE_TEMPLATE: str = "modern-blue"  # Fallback template
```

#### 2. Models (`app/models/og_images.py`)

**OGImageRequest**: Request validation

- `title`: Post title (max 60 chars)
- `featured_image_url`: Post's featured/cover image URL (used as background)
- `author_name`: Author name (optional)
- `author_avatar`: Author avatar URL (optional)
- `template`: Template name (fallback if no featured image)
- `category`: Post category (optional)

**OGImageResponse**: Response format

- `url`: Full-size OG image URL (1200x630)
- `preview_url`: Smaller preview for editor (600x315)
- `width`, `height`, `format`: Image metadata

**TemplateInfo**: Template information

- `name`: Template identifier
- `display_name`: Human-readable name
- `thumbnail_url`: Preview thumbnail
- `description`: Template description

#### 3. Service (`app/services/cloudinary_og.py`)

**CloudinaryOGService**: Core OG image generation logic

**Key Methods:**

- `generate_og_image()`: Generate OG image with overlays
- `upload_template()`: Upload custom templates
- `list_templates()`: List available templates
- `delete_template()`: Remove templates

**Features:**

- Signed URLs for security
- Dynamic text overlays
- Author avatar support (circular crop)
- Category badges
- Logo placement
- Automatic contrast enhancement
- Preview generation

#### 4. Router (`app/routers/og_images.py`)

**Endpoints:**

**POST `/api/og-images/generate`**

- Generate OG image URL
- Public endpoint (no auth required)
- Returns full-size and preview URLs

**GET `/api/og-images/templates`**

- List available templates
- Public endpoint
- Returns template info with thumbnails

**POST `/api/og-images/upload-template`**

- Upload custom template
- Admin only
- Accepts image file upload

**DELETE `/api/og-images/templates/{template_name}`**

- Delete template
- Admin only
- Removes from Cloudinary

## Setup Instructions

### 1. Install Cloudinary SDK

```bash
cd backend
uv add cloudinary
```

### 2. Get Cloudinary Credentials

1. Sign up at <https://cloudinary.com> (free tier available)
2. Go to Dashboard → Settings → Access Keys
3. Copy:
   - Cloud Name
   - API Key
   - API Secret

### 3. Configure Environment Variables

Add to `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
CLOUDINARY_BASE_TEMPLATE="modern-blue"
```

### 4. Upload Base Template

Upload a 1200x630 image to Cloudinary:

**Option A: Via Cloudinary Dashboard**

1. Go to Media Library
2. Upload image
3. Set Public ID to: `blog-og-template`

**Option B: Via API**

```python
import cloudinary.uploader
cloudinary.uploader.upload(
    "path/to/template.jpg",
    public_id="blog-og-template"
)
```

### 5. Test the API

```bash
# Start backend
cd backend
uv run fastapi dev app/main.py

# Test generation
curl -X POST http://localhost:8000/api/og-images/generate \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete Guide to React Hooks",
    "author_name": "John Doe",
    "category": "Technology"
  }'
```

## API Usage Examples

### Generate OG Image

```bash
POST /api/og-images/generate
Content-Type: application/json

# With featured image (recommended)
{
  "title": "10 Tips for Better Code",
  "featured_image_url": "https://example.com/post-cover.jpg",
  "author_name": "Jane Smith",
  "author_avatar": "https://example.com/avatar.jpg",
  "category": "Programming"
}

# Without featured image (uses template)
{
  "title": "10 Tips for Better Code",
  "author_name": "Jane Smith",
  "author_avatar": "https://example.com/avatar.jpg",
  "category": "Programming",
  "template": "modern-blue"
}

Response:
{
  "url": "https://res.cloudinary.com/.../image.jpg",
  "preview_url": "https://res.cloudinary.com/.../image.jpg",
  "width": 1200,
  "height": 630,
  "format": "jpg"
}
```

**How it works:**

- If `featured_image_url` is provided: Uses the post's image as background
- If no featured image: Uses the specified template as background
- Adds a dark overlay (40% opacity) for text contrast
- Overlays title, author info, and category badge

### List Templates

```bash
GET /api/og-images/templates

Response:
[
  {
    "name": "default",
    "display_name": "Default Template",
    "thumbnail_url": "https://res.cloudinary.com/.../thumb.jpg",
    "description": "Default OG image template"
  }
]
```

### Upload Template (Admin)

```bash
POST /api/og-images/upload-template
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <image_file>
template_name: "tech-template"

Response:
{
  "success": true,
  "message": "Template uploaded successfully",
  "template": {
    "name": "tech-template",
    "public_id": "og-templates/tech-template",
    "url": "https://res.cloudinary.com/..."
  }
}
```

## Cloudinary Transformations

### Transformation Layers

The service builds Cloudinary transformations in layers:

1. **Base Resize**: `w_1200,h_630,c_fill`
2. **Dark Overlay**: `overlay:black,opacity:30`
3. **Category Badge**: `l_text:Arial_24_bold:TECH/co_white/b_rgb:667eea`
4. **Title**: `l_text:Arial_60_bold:Your%20Title/co_white/w_1000,c_fit`
5. **Author Avatar**: `l_fetch:avatar_url/w_60,h_60,c_fill,r_max`
6. **Author Name**: `l_text:Arial_30:By%20Author/co_white`
7. **Logo**: `l_fetch:logo_url/w_100,h_100,c_fit`

### Example Generated URL

```
https://res.cloudinary.com/demo/image/upload/
w_1200,h_630,c_fill/
overlay:black,opacity:30/
l_text:Arial_24_bold:TECHNOLOGY/co_white/b_rgb:667eea/g_north_west,x_50,y_50/
l_text:Arial_60_bold:Complete%20Guide/co_white/w_1000,c_fit/g_north,y_200/
l_fetch:https%3A%2F%2Favatar.url/w_60,h_60,c_fill,r_max/g_south_west,x_50,y_50/
l_text:Arial_30:By%20John%20Doe/co_white/g_south_west,x_120,y_60/
blog-og-template.jpg
```

## Security Features

### Signed URLs

All generated URLs are signed using Cloudinary's API secret:

```python
cloudinary_url(
    base_template,
    transformation=transformations,
    sign_url=True  # Prevents URL tampering
)
```

### Admin-Only Operations

Template upload/delete require admin authentication:

```python
# Verify admin role
profile = supabase.table("profiles").select("role").eq("id", user_id).single().execute()
if profile.data.get("role") != "admin":
    raise HTTPException(status_code=403)
```

## Performance Optimizations

### 1. Preview URLs

Generate smaller previews for editor (600x315):

```python
preview_transformations = transformations.copy()
preview_transformations[0] = {
    "width": 600,
    "height": 315,
    "crop": "fill",
    "quality": "auto:low",
}
```

### 2. Automatic Quality

Use Cloudinary's auto-quality:

```python
"quality": "auto:good"  # Balances quality and file size
```

### 3. CDN Caching

Cloudinary automatically caches transformed images on their CDN.

### 4. Singleton Service

Service instance is reused across requests:

```python
_og_service: Optional[CloudinaryOGService] = None

def get_og_service(settings):
    global _og_service
    if _og_service is None:
        _og_service = CloudinaryOGService(...)
    return _og_service
```

## Error Handling

### Configuration Errors

```python
if not all([cloud_name, api_key, api_secret]):
    raise ValueError("Cloudinary credentials not configured")
```

### Generation Errors

```python
try:
    result = og_service.generate_og_image(...)
except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))
```

### File Upload Errors

```python
if not file.content_type.startswith("image/"):
    raise HTTPException(status_code=400, detail="File must be an image")
```

## Testing

### Unit Tests

```python
# Test OG generation
def test_generate_og_image():
    service = CloudinaryOGService(cloud_name, api_key, api_secret)
    result = service.generate_og_image(
        title="Test Post",
        author_name="Test Author"
    )
    assert "url" in result
    assert result["width"] == 1200
    assert result["height"] == 630
```

### Integration Tests

```python
# Test API endpoint
def test_generate_endpoint():
    response = client.post("/api/og-images/generate", json={
        "title": "Test Post"
    })
    assert response.status_code == 200
    assert "url" in response.json()
```

## Troubleshooting

### Issue: "Cloudinary credentials not configured"

**Solution**: Add credentials to `.env` file

### Issue: "Template not found"

**Solution**: Upload base template to Cloudinary with correct public ID

### Issue: "Text not appearing"

**Solution**:

- Check text encoding (special characters)
- Verify font name (Arial, Roboto, etc.)
- Ensure text color contrasts with background

### Issue: "Slow generation"

**Solution**:

- Use preview URLs during editing
- Cache generated URLs
- Consider eager transformations

### Issue: "Images not loading"

**Solution**:

- Check Cloudinary credentials
- Verify CORS settings in Cloudinary dashboard
- Check signed URL configuration

## Next Steps

### Frontend Integration

1. Create API client functions
2. Build enhanced OGImagePreview component
3. Add template selector
4. Implement real-time preview
5. Add download and copy features

### Enhancements

- [ ] Custom fonts support
- [ ] Color scheme customization
- [ ] Multiple template support
- [ ] A/B testing for OG images
- [ ] Analytics tracking (click-through rates)
- [ ] Batch generation for multiple posts
- [ ] Video OG images (animated)

## Resources

- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [Text Overlays Guide](https://cloudinary.com/documentation/image_transformations#adding_text_captions)
- [Image Transformations](https://cloudinary.com/documentation/image_transformations)
- [Python SDK](https://cloudinary.com/documentation/django_integration)
- [OG Image Best Practices](https://www.opengraph.xyz/)

## Support

For issues or questions:

1. Check Cloudinary dashboard for errors
2. Review backend logs
3. Verify environment variables
4. Test with simple examples first
5. Check Cloudinary API status
