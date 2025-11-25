import { useState, useEffect } from 'react';
import { User, Camera } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { storageApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import Spinner from '../UI/Spinner';

/**
 * ProfileSettings Component
 * 
 * Manages user profile information including:
 * - Avatar upload and preview
 * - Personal details (Name, Username, Bio, Website)
 * 
 * @param {Object} props
 * @param {Object} props.user - The current authenticated user object
 * @param {Object} props.profile - The user's extended profile data from Supabase
 */
export default function ProfileSettings({ user, profile }) {
  const toast = useToast();
  
  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    bio: '',
    website: ''
  });
  
  // Avatar State
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // Initialize form data when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        website: profile.website || ''
      });

      // Set initial avatar preview
      if (profile.avatar_storage_path) {
        setAvatarPreview(supabase.storage.from('avatars').getPublicUrl(profile.avatar_storage_path).data.publicUrl);
      } else if (profile.avatar_url) {
        setAvatarPreview(profile.avatar_url);
      }
    }
  }, [profile]);

  /**
   * Handles file selection for avatar upload
   * Validates file type (image) and size (<2MB)
   * Creates a local preview URL
   */
  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar must be less than 2MB');
      return;
    }

    setAvatarFile(file);

    // Create local preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  /**
   * Submits profile changes to Supabase
   * Handles both text data updates and avatar file upload
   */
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let avatarPath = profile?.avatar_storage_path;

      // Upload new avatar if selected
      if (avatarFile) {
        try {
          const result = await storageApi.uploadAvatar(avatarFile, user.id);
          avatarPath = result.path;
        } catch (uploadError) {
          console.error('Avatar upload error:', uploadError);
          // Check if it's a bucket not found error
          if (uploadError.message?.includes('Bucket not found')) {
            toast.error('Avatar upload is not configured. Please contact your administrator to set up the storage bucket.');
          } else {
            toast.error('Failed to upload avatar. Profile will be updated without avatar change.');
          }
          // Continue with profile update even if avatar upload fails
          avatarPath = profile?.avatar_storage_path; // Keep existing avatar
        }
      }

      // Update profile data in Supabase
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          username: formData.username,
          bio: formData.bio,
          website: formData.website,
          avatar_storage_path: avatarPath
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Profile updated successfully');
      setAvatarFile(null); // Reset file input
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
      <form onSubmit={handleProfileSubmit} className="space-y-6">
        {/* Avatar Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Profile Picture
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="w-12 h-12 text-gray-400" />
                </div>
              )}
              <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary-light transition-colors">
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />
              </label>
            </div>
            <div className="text-sm text-gray-600 text-center sm:text-left">
              <p>JPG, PNG or WebP</p>
              <p>Max size: 2MB</p>
            </div>
          </div>
        </div>

        {/* Full Name Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="John Doe"
          />
        </div>

        {/* Username Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Username
          </label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="johndoe"
          />
        </div>

        {/* Bio Textarea */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Tell us about yourself..."
          />
        </div>

        {/* Website Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website
          </label>
          <input
            type="url"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="https://example.com"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving && <Spinner size="sm" color="border-white" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
