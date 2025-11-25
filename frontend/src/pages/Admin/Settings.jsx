import { useState, useEffect } from 'react';
import { 
  User, Mail, Globe, Calendar, Camera, Settings as SettingsIcon, 
  Key, Shield, Lock, Eye, EyeOff, AlertTriangle, Trash2, Download
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { storageApi } from '../../api/client';
import { RoleGate } from '../../components/Auth/ProtectedRoute';
import { useToast } from '../../contexts/ToastContext';
import { format } from 'date-fns';
import Spinner from '../../components/UI/Spinner';
import PasswordStrength from '../../components/UI/PasswordStrength';
import ConfirmDialog from '../../components/UI/ConfirmDialog';

export default function Settings() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile state
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    bio: '',
    website: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // Security state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Email change state
  const [emailData, setEmailData] = useState({
    newEmail: '',
    password: '',
  });
  const [changingEmail, setChangingEmail] = useState(false);

  // Admin state
  const [adminSecret, setAdminSecret] = useState('');
  const [newAdminSecret, setNewAdminSecret] = useState('');
  const [savingSecret, setSavingSecret] = useState(false);

  // Dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    show: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        website: profile.website || ''
      });

      // Set avatar preview
      if (profile.avatar_storage_path) {
        setAvatarPreview(supabase.storage.from('avatars').getPublicUrl(profile.avatar_storage_path).data.publicUrl);
      } else if (profile.avatar_url) {
        setAvatarPreview(profile.avatar_url);
      }

      // Load admin secret if admin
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
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar must be less than 2MB');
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

  const handleProfileSubmit = async (e) => {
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

      toast.success('Profile updated successfully');
      setAvatarFile(null);
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    // Validation
    if (!passwordData.currentPassword) {
      toast.warning('Please enter your current password');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.warning('New password must be at least 8 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.currentPassword ===  passwordData.newPassword) {
      toast.warning('New password must be different from current password');
      return;
    }

    setChangingPassword(true);

    try {
      // Verify current password by attempting to sign in
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwordData.currentPassword,
      });

      if (signInError) {
        toast.error('Current password is incorrect');
        setChangingPassword(false);
        return;
      }

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;

      toast.success('Password updated successfully', {
        title: 'Success',
        duration: 6000,
      });

      // Reset form
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Password change error:', error);
      toast.error(error.message || 'Failed to update password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();

    // Validation
    if (!emailData.newEmail) {
      toast.warning('Please enter a new email address');
      return;
    }

    if (!emailData.password) {
      toast.warning('Please enter your password to confirm');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailData.newEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (emailData.newEmail === user.email) {
      toast.warning('This is already your current email');
      return;
    }

    setChangingEmail(true);

    try {
      // Verify password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: emailData.password,
      });

      if (signInError) {
        toast.error('Password is incorrect');
        setChangingEmail(false);
        return;
      }

      // Update email
      const { error } = await supabase.auth.updateUser({
        email: emailData.newEmail
      });

      if (error) throw error;

      toast.info('Confirmation email sent to your new address', {
        title: 'Verify Your New Email',
        duration: 10000,
      });

      // Reset form
      setEmailData({
        newEmail: '',
        password: '',
      });
    } catch (error) {
      console.error('Email change error:', error);
      
      if (error.message.includes('already registered')) {
        toast.error('This email is already in use');
      } else {
        toast.error(error.message || 'Failed to update email');
      }
    } finally {
      setChangingEmail(false);
    }
  };

  const handleUpdateAdminSecret = async (e) => {
    e.preventDefault();
    
    if (!newAdminSecret || newAdminSecret.length < 8) {
      toast.warning('Admin secret must be at least 8 characters long');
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
      toast.success('Admin secret updated successfully');
    } catch (error) {
      console.error('Error updating admin secret:', error);
      toast.error(error.message || 'Failed to update admin secret');
    } finally {
      setSavingSecret(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'account', name: 'Account', icon: Mail },
    { id: 'security', name: 'Security', icon: Lock },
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

        {/* Tabs - Responsive */}
        <div className="border-b border-gray-200">
          <div className="overflow-x-auto overflow-y-hidden scrollbar-hide">
            <nav className="-mb-px flex space-x-4 sm:space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-2 sm:px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              {/* Avatar Upload */}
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
                  className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving && <Spinner size="sm" color="border-white" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="w-5 h-5" />
                <span>{user?.email}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                To change your email, use the Security tab
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize">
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
                <span>{new Date(profile?.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</span>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab - NEW */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Password Change */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
              <div className="border-b border-gray-200 pb-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-gray-900">Change Password</h3>
                </div>
                <p className="text-sm text-gray-600">Update your password to keep your account secure</p>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-5">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {passwordData.newPassword && (
                    <div className="mt-3">
                      <PasswordStrength password={passwordData.newPassword} />
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                    <p className="text-sm text-red-600 mt-1">Passwords do not match</p>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {changingPassword && <Spinner size="sm" color="border-white" />}
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>

            {/* Email Change */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
              <div className="border-b border-gray-200 pb-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-gray-900">Change Email Address</h3>
                </div>
                <p className="text-sm text-gray-600">You will receive a confirmation email at your new address</p>
              </div>

              <form onSubmit={handleEmailChange} className="space-y-5">
                {/* Current Email (display only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Email
                  </label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                    {user?.email}
                  </div>
                </div>

                {/* New Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Email Address
                  </label>
                  <input
                    type="email"
                    value={emailData.newEmail}
                    onChange={(e) => setEmailData({...emailData, newEmail: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="new@example.com"
                  />
                </div>

                {/* Password Confirmation */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm with Password
                  </label>
                  <input
                    type="password"
                    value={emailData.password}
                    onChange={(e) => setEmailData({...emailData, password: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> After submitting, you'll receive a confirmation email at your new address. 
                    Click the link in that email to complete the change.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={changingEmail}
                    className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {changingEmail && <Spinner size="sm" color="border-white" />}
                    {changingEmail ? 'Sending...' : 'Change Email'}
                  </button>
                </div>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 rounded-lg border-2 border-red-200 p-4 sm:p-6">
              <div className="border-b border-red-200 pb-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <h3 className="text-lg font-semibold text-red-900">Danger Zone</h3>
                </div>
                <p className="text-sm text-red-700">Irreversible and destructive actions</p>
              </div>

              <div className="space-y-4">
                {/* Account Deletion */}
                <div className="bg-white rounded-lg border border-red-300 p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-900 mb-1">Delete Account</h4>
                      <p className="text-xs text-gray-600">
                        Permanently delete your account and all associated data. This action cannot be undone.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDialog({
                          show: true,
                          title: 'Delete Account',
                          message: 'Are you sure you want to delete your account? This action cannot be undone and you will lose all your data including posts and comments.',
                          onConfirm: async () => {
                            toast.warning('Account deletion is not yet implemented. Please contact support.');
                          },
                        });
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap flex items-center gap-2 justify-center sm:justify-start"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </button>
                  </div>
                </div>

                {/* Data Export */}
                <div className="bg-white rounded-lg border border-gray-300 p-4">
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-1">Export All Your Data</h4>
                      <p className="text-xs text-gray-600">
                        Download a complete copy of all your data including profile, posts, and comments.
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* JSON Export */}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            toast.info('Preparing JSON export...', { duration: 3000 });

                            const [profileRes, postsRes, commentsRes] = await Promise.all([
                              supabase.from('profiles').select('*').eq('id', user.id).single(),
                              supabase.from('posts').select('*').eq('author_id', user.id),
                              supabase.from('comments').select('*').eq('user_id', user.id)
                            ]);

                            const exportData = {
                              export_date: new Date().toISOString(),
                              user_id: user.id,
                              email: user.email,
                              profile: profileRes.data,
                              posts: postsRes.data || [],
                              comments: commentsRes.data || [],
                              statistics: {
                                total_posts: postsRes.data?.length || 0,
                                total_comments: commentsRes.data?.length || 0,
                              }
                            };

                            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                              type: 'application/json'
                            });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `user-data-${format(new Date(), 'yyyy-MM-dd')}.json`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);

                            toast.success('JSON export complete!');
                          } catch (error) {
                            console.error('Export error:', error);
                            toast.error('Failed to export data');
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2 justify-center"
                      >
                        <Download className="w-4 h-4" />
                        Export as JSON
                      </button>

                      {/* CSV Export */}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            toast.info('Preparing CSV export...', { duration: 3000 });

                            const [profileRes, postsRes, commentsRes] = await Promise.all([
                              supabase.from('profiles').select('*').eq('id', user.id).single(),
                              supabase.from('posts').select('*').eq('author_id', user.id),
                              supabase.from('comments').select('*').eq('user_id', user.id)
                            ]);

                            // Helper to convert to CSV
                            const toCSV = (data, headers) => {
                              if (!data || data.length === 0) return headers.join(',') + '\n';
                              const rows = data.map(row => 
                                headers.map(h => {
                                  const val = row[h];
                                  if (val === null || val === undefined) return '';
                                  const str = String(val).replace(/"/g, '""');
                                  return str.includes(',') || str.includes('"') || str.includes('\n') 
                                    ? `"${str}"` : str;
                                }).join(',')
                              );
                              return headers.join(',') + '\n' + rows.join('\n');
                            };

                            // Create CSV content
                            const profileCSV = toCSV(
                              [profileRes.data],
                              ['id', 'email', 'full_name', 'username', 'bio', 'website', 'role', 'created_at']
                            );

                            const postsCSV = toCSV(
                              postsRes.data || [],
                              ['id', 'title', 'slug', 'content', 'published', 'view_count', 'created_at', 'updated_at']
                            );

                            const commentsCSV = toCSV(
                              commentsRes.data || [],
                              ['id', 'post_id', 'content', 'created_at']
                            );

                            // Create a simple text file with all CSVs
                            const combined = `=== PROFILE ===\n${profileCSV}\n\n=== POSTS ===\n${postsCSV}\n\n=== COMMENTS ===\n${commentsCSV}`;
                            
                            const blob = new Blob([combined], { type: 'text/csv' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `user-data-${format(new Date(), 'yyyy-MM-dd')}.csv`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);

                            toast.success('CSV export complete!');
                          } catch (error) {
                            console.error('Export error:', error);
                            toast.error('Failed to export data');
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center gap-2 justify-center"
                      >
                        <Download className="w-4 h-4" />
                        Export as CSV
                      </button>
                    </div>

                    <p className="text-xs text-gray-500">
                      <strong>JSON:</strong> Complete backup with full structure • 
                      <strong className="ml-2">CSV:</strong> Easy to view in Excel/spreadsheets
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Tab (Admin Only) */}
        {activeTab === 'system' && (
          <RoleGate requiredRole="admin">
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 space-y-6">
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
                            onClick={() => {
                              navigator.clipboard.writeText(adminSecret);
                              toast.success('Admin secret copied to clipboard');
                            }}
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
                          className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm rounded-md hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {savingSecret && <Spinner size="sm" color="border-white" />}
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

        <ConfirmDialog
          isOpen={confirmDialog.show}
          onClose={() => setConfirmDialog({ ...confirmDialog, show: false })}
          onConfirm={() => {
            confirmDialog.onConfirm?.();
            setConfirmDialog({ ...confirmDialog, show: false });
          }}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText="Confirm"
          cancelText="Cancel"
        />
      </div>
    </AdminLayout>
  );
}
