# Troubleshooting OG Image Preview

## Issue: Can't see the selector and preview in the editor

### Quick Checklist

1. ✅ **Backend is running**

   ```bash
   cd backend
   uv run python -m uvicorn app.main:app --reload --port 8000
   ```

   - Should see: "Uvicorn running on <http://127.0.0.1:8000>"

2. ✅ **Frontend is running**

   ```bash
   cd frontend
   npm run dev
   ```

   - Should see: "Local: <http://localhost:5173>"

3. ✅ **Navigate to the editor**
   - Go to: <http://localhost:5173>
   - Login as admin/editor/author
   - Click "New Post" or edit existing post

4. ✅ **Click the SEO tab**
   - Look for tabs at the top: **Content | SEO | Settings**
   - Click on **SEO** tab
   - Scroll down to see "Social Media Preview"

5. ✅ **Enable auto-generate**
   - Find checkbox: "Auto-generate OG image with backend API"
   - Check the box
   - Component should appear

### Step-by-Step Visual Guide

```
1. Open Editor
   ┌─────────────────────────────────────┐
   │ [Content] [SEO] [Settings]          │ ← Click SEO tab
   └─────────────────────────────────────┘

2. Scroll down in SEO tab
   ┌─────────────────────────────────────┐
   │ Focus Keyword                       │
   │ Meta Description                    │
   │ Open Graph Title                    │
   │ Open Graph Description              │
   │                                     │
   │ ┌─────────────────────────────────┐ │
   │ │ Social Media Preview            │ │ ← Should see this
   │ │                                 │ │
   │ │ ☐ Auto-generate OG image        │ │ ← Check this box
   │ └─────────────────────────────────┘ │
   └─────────────────────────────────────┘

3. After checking the box
   ┌─────────────────────────────────────┐
   │ ☑ Auto-generate OG image       🔄  │
   │                                     │
   │ Template: Modern Blue           ▼  │ ← Template selector
   │                                     │
   │ [OG Image Preview]                  │ ← Preview appears
   └─────────────────────────────────────┘
```

### Common Issues

#### Issue 1: SEO Tab Not Visible

**Symptom:** Can't find SEO tab

**Solution:**

- Make sure you're in the post editor (not post list)
- Look for tabs: Content, SEO, Settings
- If tabs are missing, check browser console for errors

#### Issue 2: Component Not Rendering

**Symptom:** SEO tab is empty or missing OGImagePreview

**Solution:**

1. Open browser console (F12)
2. Look for errors
3. Check if component is imported:

   ```javascript
   // In SeoTab.jsx
   import OGImagePreview from '../OGImagePreview';
   ```

#### Issue 3: Backend Not Connected

**Symptom:** "Failed to generate OG image" error

**Solution:**

1. Check backend is running:

   ```bash
   curl http://localhost:8000/api/og-images/templates
   ```

2. Should return JSON with templates
3. If not, start backend:

   ```bash
   cd backend
   uv run python -m uvicorn app.main:app --reload --port 8000
   ```

#### Issue 4: Templates Not Loading

**Symptom:** Template selector shows loading forever

**Solution:**

1. Check backend logs for errors
2. Verify Cloudinary credentials in backend/.env
3. Check templates are uploaded:

   ```bash
   cd backend
   uv run python tests/test_url_validity.py
   ```

#### Issue 5: Checkbox Doesn't Work

**Symptom:** Clicking checkbox does nothing

**Solution:**

1. Check browser console for JavaScript errors
2. Verify React is working (other UI elements work)
3. Try refreshing the page (Ctrl+R)

### Browser Console Checks

Open browser console (F12) and check for:

#### Expected (Good)

```
✓ No errors
✓ Network requests to http://localhost:8000/api/og-images/templates
✓ 200 OK responses
```

#### Errors (Bad)

```
❌ Failed to fetch
❌ CORS error
❌ 404 Not Found
❌ Component not defined
```

### Network Tab Checks

1. Open DevTools (F12)
2. Go to Network tab
3. Enable auto-generate
4. Should see:
   - `GET /api/og-images/templates` → 200 OK
   - `POST /api/og-images/generate` → 200 OK (when generating)

### Component Location

The OGImagePreview component is located at:

```
frontend/src/components/Editor/OGImagePreview.jsx
```

It's used in:

```
frontend/src/components/Editor/tabs/SeoTab.jsx
```

Which is rendered in:

```
frontend/src/components/Editor/EnhancedEditorLayout.jsx
```

### Manual Test

1. **Start backend:**

   ```bash
   cd backend
   uv run python -m uvicorn app.main:app --reload --port 8000
   ```

2. **Start frontend:**

   ```bash
   cd frontend
   npm run dev
   ```

3. **Open browser:**
   - Go to <http://localhost:5173>
   - Login
   - Click "New Post" or edit post
   - Click "SEO" tab
   - Scroll down
   - Check "Auto-generate OG image"
   - Should see template selector and preview

### Debug Mode

Add console logs to check if component is rendering:

```javascript
// In OGImagePreview.jsx
export default function OGImagePreview({ ... }) {
  console.log('OGImagePreview rendered', { title, imageUrl, category });
  
  // ... rest of component
}
```

Check browser console to see if it logs.

### Still Not Working?

1. **Clear browser cache:**
   - Ctrl+Shift+Delete
   - Clear cached images and files
   - Refresh page

2. **Restart both servers:**

   ```bash
   # Stop both (Ctrl+C)
   # Start backend
   cd backend
   uv run python -m uvicorn app.main:app --reload --port 8000
   
   # Start frontend (new terminal)
   cd frontend
   npm run dev
   ```

3. **Check file exists:**

   ```bash
   # Should exist
   ls frontend/src/components/Editor/OGImagePreview.jsx
   ls frontend/src/api/ogImages.js
   ```

4. **Verify imports:**

   ```bash
   # Check for import errors
   cd frontend
   npm run build
   ```

### Expected Behavior

When working correctly:

1. **SEO tab visible** ✓
2. **Scroll down to see "Social Media Preview"** ✓
3. **Checkbox: "Auto-generate OG image"** ✓
4. **After checking:**
   - Template selector appears ✓
   - Shows "Template: Modern Blue" ✓
   - Click to expand shows 10 templates ✓
   - OG image preview appears ✓
   - Can select different templates ✓

### Screenshots Location

If you still can't see it, check:

- Are you logged in?
- Are you in the post editor?
- Are you on the SEO tab?
- Have you scrolled down?

The component is at the **bottom of the SEO tab**, after:

- Focus Keyword
- Meta Description
- Open Graph Title
- Open Graph Description
- Canonical URL

Then you'll see:

- **Social Media Preview** (heading)
- Auto-generate checkbox
- Template selector (when enabled)
- Preview card

---

**If you've checked all of the above and still can't see it, please:**

1. Check browser console for errors
2. Check network tab for failed requests
3. Verify both servers are running
4. Try a different browser
5. Clear cache and refresh
