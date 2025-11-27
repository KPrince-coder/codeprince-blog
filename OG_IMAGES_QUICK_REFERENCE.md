# OG Images - Quick Reference

## ✅ System Status: FULLY OPERATIONAL

Both backend and frontend are connected and working.

## Quick Start

### Backend

```bash
cd backend
uv run python -m uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm run dev
```

## Usage

### In React Components

```javascript
import { ogImagesApi } from '../api/ogImages';

// Generate OG image
const result = await ogImagesApi.generate({
  title: "My Post Title",
  featured_image_url: "https://example.com/image.jpg",
  author_name: "John Doe",
  category: "Technology"
});

// Use the URL
console.log(result.url); // Full size (1200x630)
console.log(result.preview_url); // Preview (600x315)
```

### In Post Editor

1. Go to SEO tab
2. Toggle "Auto-generate OG image"
3. Image generates automatically
4. Saves with post

## API Endpoints

### Generate OG Image

```
POST /api/og-images/generate
Body: {
  "title": "Post Title",
  "featured_image_url": "https://...",
  "author_name": "Author",
  "category": "Category",
  "template": "modern-blue"
}
```

### List Templates

```
GET /api/og-images/templates
```

### Upload Template (Admin)

```
POST /api/og-images/upload-template
Content-Type: multipart/form-data
Body: file, template_name
```

### Delete Template (Admin)

```
DELETE /api/og-images/templates/{name}
```

## Available Templates

1. **modern-blue** - Professional blue gradient
2. **sunset** - Warm coral to pink
3. **forest** - Natural green
4. **purple-dream** - Creative purple
5. **ocean** - Fresh blue
6. **dark-pro** - Sleek dark gray
7. **clean-white** - Minimal white
8. **tech-grid** - Technical grid
9. **warm** - Energetic orange/yellow
10. **minimal-gray** - Neutral gray

## Testing

### Test Backend

```bash
cd backend

# Generate sample images
uv run python tests/test_og_urls.py

# Verify URLs work
uv run python tests/test_url_validity.py

# Test API endpoints
uv run python tests/test_og_api.py
```

### Test Frontend

1. Open <http://localhost:5173>
2. Create/edit a post
3. Go to SEO tab
4. Enable auto-generate
5. Verify image appears

## Files

### Backend

- `backend/app/services/cloudinary_og.py` - OG service
- `backend/app/routers/og_images.py` - API endpoints
- `backend/app/models/og_images.py` - Data models
- `backend/tests/test_og_*.py` - Tests

### Frontend

- `frontend/src/api/ogImages.js` - API client
- `frontend/src/components/Editor/OGImagePreview.jsx` - UI component
- `frontend/src/components/Editor/tabs/SeoTab.jsx` - SEO tab

## Environment Variables

### Backend (.env)

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_BASE_TEMPLATE=og-templates/og-templates/modern-blue
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:8000
```

## Troubleshooting

### Backend not starting

```bash
cd backend
uv sync
uv run python -m uvicorn app.main:app --reload
```

### Frontend errors

```bash
cd frontend
npm install
npm run dev
```

### URLs not working

```bash
cd backend
uv run python tests/test_url_validity.py
```

### Check logs

- Backend: Terminal running uvicorn
- Frontend: Browser console (F12)

## Documentation

- **Backend API**: `backend/docs/OG_IMAGE_BACKEND.md`
- **Templates**: `backend/og_templates/README.md`
- **Quick Start**: `backend/og_templates/QUICK_START.md`
- **Integration**: `FRONTEND_OG_INTEGRATION_COMPLETE.md`
- **Status**: `FRONTEND_OG_INTEGRATION_STATUS.md`

## Support

### Check Status

```bash
# Backend tests
cd backend
uv run python tests/test_url_validity.py

# Should show: 12/12 URLs passing
```

### Common Issues

**Issue**: "Failed to generate"

- Check backend is running
- Verify Cloudinary credentials
- Check browser console

**Issue**: "Image not displaying"

- Open URL directly in browser
- Check Cloudinary dashboard
- Verify templates uploaded

**Issue**: "Loading forever"

- Check network tab
- Verify API_URL in .env
- Check CORS settings

## Quick Commands

```bash
# Start everything
cd backend && uv run python -m uvicorn app.main:app --reload &
cd frontend && npm run dev

# Test backend
cd backend && uv run python tests/test_og_urls.py

# Create templates
cd backend && uv run python scripts/create_og_templates.py

# Upload templates
cd backend && uv run python scripts/upload_templates_to_cloudinary.py
```

## Status

✅ Backend: Working (12/12 tests passing)
✅ Frontend: Connected
✅ Integration: Complete
✅ Templates: 10 available
✅ Documentation: Complete

**Ready to use!** 🚀
