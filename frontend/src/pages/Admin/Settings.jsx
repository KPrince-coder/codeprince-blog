import { useState, useEffect } from 'react';
import { User, Mail, Globe, Calendar, Camera, Settings as SettingsIcon, Key, Shield } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { storageApi } from '../../api/client';
import { RoleGate } from '../../components/Auth/ProtectedRoute';
import AlertDialog from '../../components/UI/AlertDialog';

export default function Settings() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    bio: '',
    website: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [adminSecret, setAdminSecret] = useState('');
  const [newAdminSecret, setNewAdminSecret] = useState('');
  const [savingSecret, setSavingSecret] = useState(false);
  const [alert, setAlert] = useState({ show: false, title: '', message: '', type: 'info' });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        website: profile.website || ''
      });

      // Set avatar preview from existing avatar
      if (profile.avatar_storage_path) {
        setAvatarPreview(supabase.storage.from('avatars').getPublicUrl(profile.avatar_storage_path).data.publicUrl);
      } else if (profile.avatar_url) {
        setAvatarPreview(profile.avatar_url);
      }

      // Load admin secret if user is admin
      if (profile.role === 'admin') {
        loadAdminSecret();
      }
    }
  }, [profile]);

  const loadAdminSecret = async () => {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'admin_secret')
        .single();

      if (error) throw error;
      setAdminSecret(data.value);
    } catch (error) {
      console.error('Error loading admin secret:', error);
    }
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith('image/')) {
      setAlert({
        show: true,
        title: 'Invalid File',
        message: 'Please select an image file',
        type: 'error'
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        show: true,
        title: 'File Too Large',
        message: 'Avatar must be less than 2MB',
        type: 'error'
      });
      return;
    }

    setAvatarFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let avatarPath = profile?.avatar_storage_path;

      // Upload avatar if changed
      if (avatarFile) {
        const result = await storageApi.uploadAvatar(avatarFile, user.id);
        avatarPath = result.path;
      }

      // Update profile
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

      setAlert({
        show: true,
        title: 'Success',
        message: 'Profile updated successfully',
        type: 'success'
      });

      setAvatarFile(null);
    } catch (error) {
      console.error('Update error:', error);
      setAlert({
        show: true,
        title: 'Error',
        message: error.message || 'Failed to update profile',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAdminSecret = async (e) => {
    e.preventDefault();
    if (!newAdminSecret || newAdminSecret.length < 8) {
      setAlert({
        show: true,
        title: 'Invalid Secret',
        message: 'Admin secret must be at least 8 characters long',
        type: 'error'
      });
      return;
    }

    setSavingSecret(true);
    try {
      const { error } = await supabase
        .from('app_settings')
        .update({ 
          value: newAdminSecret,
          updated_by: user.id,
          updated_at: new Date().toISOString()
        })
        .eq('key', 'admin_secret');

      if (error) throw error;

      setAdminSecret(newAdminSecret);
      setNewAdminSecret('');
      setAlert({
        show: true,
        title: 'Success',
        message: 'Admin secret updated successfully',
        type: 'success'
      });
    } catch (error) {
      console.error('Error updating admin secret:', error);
      setAlert({
        show: true,
        title: 'Error',
        message: error.message || 'Failed to update admin secret',
        type: 'error'
      });
    } finally {
      setSavingSecret(false);
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'account', name: 'Account', icon: Mail },
    ...(profile?.role === 'admin' ? [{ id: 'system', name: 'System', icon: SettingsIcon }] : [])
  ];

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-600 text-sm mt-1">Manage your account settings and preferences</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Avatar Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profile Picture
                </label>
                <div className="flex items-center gap-6">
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
                  <div className="text-sm text-gray-600">
                    <p>JPG, PNG or WebP</p>
                    <p>Max size: 2MB</p>
                  </div>
                </div>
              </div>

              {/* Full Name */}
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

              {/* Username */}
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

              {/* Bio */}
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

              {/* Website */}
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

              {/* Submit */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="w-5 h-5" />
                <span>{user?.email}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed here</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {profile?.role || 'author'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Member Since
              </label>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span>{new Date(profile?.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* System Tab (Admin Only) */}
        {activeTab === 'system' && (
          <RoleGate role="admin">
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-gray-900">Admin Configuration</h3>
                </div>
                <p className="text-sm text-gray-600">Manage system-wide settings and security</p>
              </div>

              {/* Admin Secret */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Key className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-amber-900 mb-1">Admin Invite Code</h4>
                    <p className="text-xs text-amber-700 mb-3">
                      Users who enter this code during registration will be granted Admin privileges.
                      Keep this secret safe!
                    </p>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Current Secret
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="password"
                            value={adminSecret}
                            readOnly
                            className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => navigator.clipboard.writeText(adminSecret)}
                            className="px-3 py-2 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                          >
                            Copy
                          </button>
                        </div>
                      </div>

                      <form onSubmit={handleUpdateAdminSecret} className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            New Secret (min. 8 characters)
                          </label>
                          <input
                            type="text"
                            value={newAdminSecret}
                            onChange={(e) => setNewAdminSecret(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Enter new admin secret..."
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={savingSecret || !newAdminSecret}
                          className="px-4 py-2 bg-primary text-white text-sm rounded-md hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {savingSecret ? 'Updating...' : 'Update Secret'}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">Security Best Practices</h4>
                    <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                      <li>Use a strong, unique secret (at least 12 characters recommended)</li>
                      <li>Include a mix of letters, numbers, and symbols</li>
                      <li>Change the secret periodically for enhanced security</li>
                      <li>Only share the secret with trusted individuals via secure channels</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </RoleGate>
        )}

        <AlertDialog
          isOpen={alert.show}
          onClose={() => setAlert({ ...alert, show: false })}
          title={alert.title}
          message={alert.message}
          type={alert.type}
        />
      </div>
    </AdminLayout>
  );
}
