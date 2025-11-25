# Supabase Storage Setup Guide

This guide explains how to set up storage buckets for avatar and post image uploads.

## Automatic Setup (Recommended)

The easiest way to set up storage is to run the migration:

1. Go to Supabase Dashboard → **SQL Editor**
2. Run the migration: `frontend/supabase/migrations/20251129000000_setup_storage.sql`
3. Verify buckets were created in **Storage** section

This migration automatically creates both buckets with all necessary policies.

## Manual Setup (Alternative)

If you prefer to set up storage manually or the migration fails, follow these steps:

## Required Storage Buckets

### 1. Avatars Bucket

**Purpose:** Store user profile pictures

**Setup Steps:**

1. Go to Supabase Dashboard → **Storage**
2. Click **"New bucket"**
3. Configure:
   - **Name:** `avatars`
   - **Public bucket:** ✅ Enabled (so avatars are publicly accessible)
   - **File size limit:** 2 MB
   - **Allowed MIME types:** `image/*`
4. Click **"Create bucket"**

**Set Bucket Policies:**

Go to **Storage** → **Policies** → **avatars** bucket, then add these policies:

```sql
-- Policy 1: Allow authenticated users to upload their own avatar
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 2: Allow authenticated users to update their own avatar
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 3: Allow public read access to all avatars
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Policy 4: Allow users to delete their own avatar
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

### 2. Post Images Bucket

**Purpose:** Store blog post featured images and inline images

**Setup Steps:**

1. Go to Supabase Dashboard → **Storage**
2. Click **"New bucket"**
3. Configure:
   - **Name:** `post-images`
   - **Public bucket:** ✅ Enabled
   - **File size limit:** 5 MB
   - **Allowed MIME types:** `image/*`
4. Click **"Create bucket"**

**Set Bucket Policies:**

```sql
-- Policy 1: Allow authenticated users to upload post images
CREATE POLICY "Authenticated users can upload post images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'post-images');

-- Policy 2: Allow authenticated users to update post images
CREATE POLICY "Authenticated users can update post images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'post-images');

-- Policy 3: Allow public read access to all post images
CREATE POLICY "Public can view post images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'post-images');

-- Policy 4: Allow authors/editors/admins to delete post images
CREATE POLICY "Authors can delete post images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('author', 'editor', 'admin')
  )
);
```

## Verification

After creating the buckets, verify they work:

### Test Avatar Upload

1. Log in to your application
2. Go to **Settings** → **Profile**
3. Try uploading a profile picture
4. Should succeed without errors

### Test Post Image Upload

1. Go to **Admin** → **Posts** → **Create New Post**
2. Try uploading a featured image
3. Should succeed without errors

## Troubleshooting

### Error: "Bucket not found"

**Solution:**

- Verify bucket name is exactly `avatars` or `post-images` (case-sensitive)
- Check bucket was created successfully in Supabase Dashboard

### Error: "Access denied" or "Unauthorized"

**Solution:**

- Verify storage policies were created correctly
- Check user is authenticated
- For avatars, ensure user is uploading to their own folder (userId/avatar.jpg)

### Error: "File too large"

**Solution:**

- Check file size limits in bucket settings
- Avatars: max 2MB
- Post images: max 5MB

### Images not loading

**Solution:**

- Verify bucket is set to **Public**
- Check the public URL is correct
- Clear browser cache

## Optional: CDN Configuration

For production, consider setting up a CDN:

1. Go to **Storage** → **Settings**
2. Configure custom domain (if needed)
3. Enable CDN caching for better performance

## Security Best Practices

1. ✅ Always validate file types on upload
2. ✅ Enforce file size limits
3. ✅ Use user-specific folders for avatars (userId/avatar.jpg)
4. ✅ Scan uploaded files for malware (production)
5. ✅ Set appropriate CORS policies
6. ✅ Monitor storage usage and set quotas

## Storage Structure

```
avatars/
  ├── {userId}/
  │   └── avatar.{ext}
  
post-images/
  ├── {postId}/
  │   ├── featured.{ext}
  │   └── inline-{timestamp}.{ext}
```

## Need Help?

If you encounter issues:

1. Check Supabase Storage logs
2. Verify policies are active
3. Test with Supabase Storage API directly
4. Check browser console for detailed errors
