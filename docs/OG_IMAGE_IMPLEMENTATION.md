# Dynamic OG Image Generation with Cloudinary

## Overview

This system generates dynamic Open Graph images for blog posts using Cloudinary's transformation API with text overlays, branding, and custom templates.

## Architecture

### Backend Components

#### 1. Configuration (`backend/app/config.py`)

```python
# Add to Settings class:
CLOUDINARY_CLOUD_NAME: str | None = None
CLOUDINARY_API_KEY: str | None = None
CLOUDINARY_API_SECRET: str | None = None
CLOUDINARY_BASE_TEMPLATE: str = "modern-blue"  # Fallback template
```

#### 2. Service (`backend/app/services/cloudinary_og.py`)

```python
"""
Enhanced Cloudinary OG Image Service
- Generate OG images with title, author, logo
- Support multiple templates
- Signed URLs for security
- Image upload and management
"""

from cloudinary import CloudinaryImage
from cloudinary.utils import cloudinary_url
import cloudinary

def init_cloudinary(settings):
    """Initialize Cloudinary with credentials"""
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True
    )

def generate_og_image(
    title: str,
    author_name: str = "",
    author_avatar: str = "",
    template: str = "default",
    logo_url: str = "",
    category: str = "",
) -> dict:
    """
    Generate OG image URL with advanced transformations
    
    Returns:
        {
            "url": "https://res.cloudinary.com/...",
            "width": 1200,
            "height": 630,
            "format": "jpg"
        }
    """
    
def upload_template(file, template_name: str) -> str:
    """Upload custom OG template to Cloudinary"""
    
def list_templates() -> list:
    """List available OG templates"""
```

#### 3. Router (`backend/app/routers/og_images.py`)

```python
"""
OG Image Generation Endpoints
"""

@router.post("/generate")
async def generate_og_image(request: OGImageRequest):
    """
    Generate OG image URL
    
    Body:
    {
        "title": "Post Title",
        "featured_image_url": "https://example.com/post-cover.jpg",
        "author_name": "John Doe",
        "author_avatar": "url",
        "template": "modern-blue",  # Used if no featured_image_url
        "category": "Technology"
    }
    
    Returns:
    {
        "url": "cloudinary_url",
        "preview_url": "smaller_preview",
        "width": 1200,
        "height": 630
    }
    """

@router.post("/upload-template")
async def upload_template(file: UploadFile):
    """Upload custom OG template (admin only)"""

@router.get("/templates")
async def list_templates():
    """List available templates"""
```

#### 4. Models (`backend/app/models/og_images.py`)

```python
class OGImageRequest(BaseModel):
    title: str = Field(max_length=60)
    featured_image_url: str | None = None  # Post's featured image
    author_name: str | None = None
    author_avatar: str | None = None
    template: str = "default"  # Fallback if no featured image
    category: str | None = None

class OGImageResponse(BaseModel):
    url: str
    preview_url: str
    width: int = 1200
    height: int = 630
    format: str = "jpg"
```

### Frontend Components

#### 1. Enhanced OGImagePreview Component

```jsx
/**
 * Features:
 * - Real-time preview as user types
 * - Multiple template selection
 * - Live Cloudinary generation
 * - Platform-specific previews (Facebook, Twitter, LinkedIn)
 * - Download generated image
 * - Copy OG tags
 */

export default function OGImagePreview({
  title,
  description,
  author,
  authorAvatar,
  category,
  onImageGenerated
}) {
  const [ogUrl, setOgUrl] = useState('');
  const [template, setTemplate] = useState('default');
  const [templates, setTemplates] = useState([]);
  const [generating, setGenerating] = useState(false);
  
  // Auto-generate on title change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (title) generateOGImage();
    }, 500);
    return () => clearTimeout(timer);
  }, [title, author, template]);
  
  const generateOGImage = async () => {
    const response = await ogImageApi.generate({
      title,
      featured_image_url: featuredImage,  // Post's cover image
      author_name: author,
      author_avatar: authorAvatar,
      template,  // Fallback if no featured image
      category
    });
    setOgUrl(response.url);
    onImageGenerated?.(response);
  };
  
  return (
    <div className="og-preview">
      {/* Template Selector */}
      <TemplateSelector 
        templates={templates}
        selected={template}
        onChange={setTemplate}
      />
      
      {/* Live Preview */}
      <div className="preview-card">
        <img src={ogUrl} alt="OG Preview" />
        <div className="preview-meta">
          <h4>{title}</h4>
          <p>{description}</p>
        </div>
      </div>
      
      {/* Platform Tabs */}
      <PlatformPreviews url={ogUrl} title={title} description={description} />
      
      {/* Actions */}
      <div className="actions">
        <button onClick={generateOGImage}>
          <RefreshCw /> Regenerate
        </button>
        <button onClick={downloadImage}>
          <Download /> Download
        </button>
        <button onClick={copyOGTags}>
          <Copy /> Copy OG Tags
        </button>
      </div>
    </div>
  );
}
```

#### 2. API Client (`frontend/src/api/client.js`)

```javascript
export const ogImageApi = {
  generate: async (data) => {
    return await apiFetch('/og-images/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  listTemplates: async () => {
    return await apiFetch('/og-images/templates');
  },
  
  uploadTemplate: async (file, name) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    return await apiFetch('/og-images/upload-template', {
      method: 'POST',
      body: formData,
    });
  },
};
```

## Cloudinary Transformation Examples

### Basic Title Overlay

```
c_fill,w_1200,h_630/
l_text:Arial_60_bold:Your%20Title/
co_white/
c_fit,w_1000/
fl_layer_apply,g_north,y_250
```

### With Author and Logo

```
c_fill,w_1200,h_630/
l_text:Arial_60_bold:Your%20Title/co_white/c_fit,w_1000/fl_layer_apply,g_north,y_250/
l_text:Arial_30:By%20Author/co_white/fl_layer_apply,g_south,y_150/
l_fetch:https://logo.url/w_100/fl_layer_apply,g_south_east,x_50,y_50
```

### With Category Badge

```
c_fill,w_1200,h_630/
l_text:Arial_24_bold:TECHNOLOGY/co_white/b_rgb:667eea/fl_layer_apply,g_north_west,x_50,y_50
```

## Setup Instructions

### 1. Get Cloudinary Credentials

1. Sign up at <https://cloudinary.com>
2. Get Cloud Name, API Key, API Secret from Dashboard
3. Add to `.env`:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
CLOUDINARY_BASE_TEMPLATE="modern-blue"
```

### 2. Install Cloudinary SDK

```bash
cd backend
uv add cloudinary
```

### 3. Create and Upload Templates

Generate base templates:

```bash
cd backend
uv add pillow  # If not already installed
uv run python create_og_templates.py
```

This creates 10 templates in `backend/og_templates/`:

- `modern-blue.jpg` - Professional blue gradient
- `sunset.jpg` - Warm coral to pink
- `forest.jpg` - Natural green gradient
- `purple-dream.jpg` - Creative purple
- `ocean.jpg` - Fresh blue gradient
- `dark-pro.jpg` - Sleek dark gray
- `clean-white.jpg` - Minimal white
- `tech-grid.jpg` - Technical grid pattern
- `warm.jpg` - Energetic orange/yellow
- `minimal-gray.jpg` - Neutral gray gradient

Upload templates to Cloudinary (admin only):

- Use the `/api/og-images/upload-template` endpoint
- Or manually upload to Cloudinary dashboard

### 4. Test Generation

```bash
# Test endpoint
curl -X POST http://localhost:8000/api/og-images/generate \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Post", "author_name": "John Doe"}'
```

## How It Works

The system generates OG images in two ways:

### 1. With Featured Image (Recommended)

- Uses the post's featured/cover image as background
- Adds 40% dark overlay for text contrast
- Overlays title, author, and category
- Best for posts with good cover images

### 2. With Template (Fallback)

- Uses a pre-designed template as background
- Same overlays applied
- Best for posts without featured images
- 10 templates available (see templates section)

## Features

### Current Features

- ✅ Featured image as background
- ✅ 10 pre-designed templates
- ✅ Dynamic title overlay
- ✅ Author name and avatar
- ✅ Category badges
- ✅ Auto-generation toggle
- ✅ Real-time preview
- ✅ Signed URLs for security
- ✅ Preview and full-size versions

### Enhanced Features to Add

- 🎨 Template selector UI
- 📊 View count badge
- 🎨 Custom fonts and colors
- 💾 Save generated images to Supabase Storage
- 📋 Copy OG meta tags
- ⬇️ Download generated image
- 🔄 Template management UI
- 📱 Platform-specific previews (Facebook, Twitter, LinkedIn)

## Best Practices

1. **Image Optimization**
   - Use WebP format for smaller size
   - Enable auto-quality (`q_auto`)
   - Use lazy loading

2. **Caching**
   - Cache generated URLs (they don't change)
   - Use CDN for faster delivery

3. **Security**
   - Sign URLs if using strict transformations
   - Validate input (title length, special chars)
   - Rate limit generation endpoint

4. **Performance**
   - Debounce preview generation
   - Show loading states
   - Preload common templates

## Example Integration in Editor

```jsx
// In Editor component
<OGImagePreview
  title={postTitle}
  description={metaDescription}
  author={currentUser.name}
  authorAvatar={currentUser.avatar}
  category={selectedCategory}
  onImageGenerated={(ogData) => {
    // Save OG URL to post
    setPostData(prev => ({
      ...prev,
      og_image_url: ogData.url
    }));
  }}
/>
```

## Troubleshooting

### Images not loading

- Check Cloudinary credentials
- Verify base template exists
- Check CORS settings in Cloudinary

### Text not appearing

- Verify font name (Arial, Roboto, etc.)
- Check text encoding (special characters)
- Ensure text color contrasts with background

### Slow generation

- Use smaller preview images during editing
- Cache generated URLs
- Consider using Cloudinary's eager transformations

## Resources

- [Cloudinary Docs](https://cloudinary.com/documentation)
- [Text Overlays](https://cloudinary.com/documentation/image_transformations#adding_text_captions)
- [Image Transformations](https://cloudinary.com/documentation/image_transformations)
- [OG Image Best Practices](https://www.opengraph.xyz/)
