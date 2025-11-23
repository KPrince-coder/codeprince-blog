# Supabase Storage Setup Guide

This guide walks you through setting up storage buckets for avatars and post images.

## Step 1: Create Storage Buckets

### Using Supabase Dashboard:

1. Go to your Supabase project dashboard
2. Navigate to **Storage** in the sidebar
3. Click **Create a new bucket**

### Create `avatars` Bucket

- **Name**: `avatars`
- **Public**: ✅ Yes (public access for viewing)
- **File size limit**: 2MB
- **Allowed MIME types**: `image/jpeg, image/png, image/webp, image/gif`

### Create `post-images` Bucket

- **Name**: `post-images`
- **Public**: ✅ Yes (public access for viewing)
- **File size limit**: 5MB
- **Allowed MIME types**: `image/jpeg, image/png, image/webp, image/gif`

---

## Step 2: Set Up Storage Policies

### For `avatars` Bucket

**Policy 1: Public Read Access**

```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );
```

**Policy 2: Authenticated Upload**

```sql
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

**Policy 3: Users Can Update Their Own Avatar**

```sql
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

**Policy 4: Users Can Delete Their Own Avatar**

```sql
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### For `post-images` Bucket

**Policy 1: Public Read Access**

```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'post-images' );
```

**Policy 2: Authors Can Upload**

```sql
CREATE POLICY "Authors can upload post images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('author', 'editor', 'admin')
  )
);
```

**Policy 3: Authors Can Update Their Images**

```sql
CREATE POLICY "Authors can update post images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('author', 'editor', 'admin')
  )
);
```

**Policy 4: Authors Can Delete Their Images**

```sql
CREATE POLICY "Authors can delete post images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('author', 'editor', 'admin')
  )
);
```

---

## Step 3: Verify Setup

1. Go to **Storage** → **Policies** in Supabase dashboard
2. Ensure all policies are active
3. Test upload by running:

```javascript
const { data, error } = await supabase.storage
  .from("avatars")
  .upload(`${userId}/avatar.png`, file);
```

---

## File Structure

### Avatars

```
avatars/
  └── {user_id}/
      └── avatar.{ext}
```

### Post Images

```
post-images/
  └── {post_id}/
      ├── featured-image.{ext}
      └── content-image-1.{ext}
```

---

## Integration Notes

- Frontend code will handle uploads via `supabase.storage` API
- Public URLs: `https://{project}.supabase.co/storage/v1/object/public/{bucket}/{path}`
- Storage paths saved to database: `avatar_storage_path`, `featured_image_path`
- Fallback to external URLs: `avatar_url`, `image_url`
