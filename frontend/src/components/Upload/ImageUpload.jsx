import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { storageApi } from '../../api/client';
import AlertDialog from '../UI/AlertDialog';

export default function ImageUpload({ onImageSet, currentImage, label = "Featured Image" }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [useUrl, setUseUrl] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [alert, setAlert] = useState({ show: false, title: '', message: '', type: 'info' });
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setAlert({
        show: true,
        title: 'Invalid File Type',
        message: 'Please select an image file (JPEG, PNG, WebP, or GIF)',
        type: 'error'
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAlert({
        show: true,
        title: 'File Too Large',
        message: 'Image size must be less than 5MB',
        type: 'error'
      });
      return;
    }

    setUploading(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to storage
      const result = await storageApi.uploadPostImage(file, 'temp', 'featured');
      
      onImageSet({
        path: result.path,
        url: result.publicUrl
      });

      setAlert({
        show: true,
        title: 'Upload Successful',
        message: 'Image uploaded successfully',
        type: 'success'
      });
    } catch (error) {
      console.error('Upload error:', error);
      setAlert({
        show: true,
        title: 'Upload Failed',
        message: '

Failed to upload image. Please try again.',
        type: 'error'
      });
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleUrlSubmit = () => {
    if (!imageUrl.trim()) return;

    // Basic URL validation
    try {
      new URL(imageUrl);
      setPreview(imageUrl);
      onImageSet({
        path: null,
        url: imageUrl
      });
      setAlert({
        show: true,
        title: 'Image URL Set',
        message: 'Image URL has been set successfully',
        type: 'success'
      });
    } catch {
      setAlert({
        show: true,
        title: 'Invalid URL',
        message: 'Please enter a valid image URL',
        type: 'error'
      });
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setImageUrl('');
    onImageSet(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUseUrl(!useUrl)}
            className="text-sm text-accent hover:underline flex items-center gap-1"
          >
            {useUrl ? <Upload className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
            {useUrl ? 'Upload File' : 'Use URL'}
          </button>
        </div>
      </div>

      {!preview ? (
        <div>
          {!useUrl ? (
            // File Upload
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="flex flex-col items-center gap-2">
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    <p className="text-sm text-gray-600">Uploading...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <p className="text-sm font-medium text-gray-700">Click to upload image</p>
                    <p className="text-xs text-gray-500">PNG, JPG, WebP or GIF (max 5MB)</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            // URL Input
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-light transition-colors"
              >
                Set URL
              </button>
            </div>
          )}
        </div>
      ) : (
        // Preview
        <div className="relative group">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-64 object-cover rounded-lg border border-gray-200"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <AlertDialog
        isOpen={alert.show}
        onClose={() => setAlert({ ...alert, show: false })}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </div>
  );
}
