import { useState } from 'react';
import { 
  Lock, Mail, Eye, EyeOff, AlertTriangle, Trash2, Download 
} from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import Spinner from '../UI/Spinner';
import PasswordStrength from '../UI/PasswordStrength';
import ConfirmDialog from '../UI/ConfirmDialog';

/**
 * SecuritySettings Component
 * 
 * Handles all security-related user settings including:
 * - Password change with strength validation
 * - Email address update with verification
 * - Data export (JSON/CSV)
 * - Account deletion (Danger Zone)
 * 
 * @param {Object} props
 * @param {Object} props.user - The current authenticated user object
 */
export default function SecuritySettings({ user }) {
  const toast = useToast();

  // Password Change State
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

  // Email Change State
  const [emailData, setEmailData] = useState({
    newEmail: '',
    password: '',
  });
  const [changingEmail, setChangingEmail] = useState(false);

  // Dialog State
  const [confirmDialog, setConfirmDialog] = useState({
    show: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  /**
   * Toggles the visibility of password fields
   * @param {string} field - The field identifier ('current', 'new', or 'confirm')
   */
  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  /**
   * Handles the password change form submission
   * Validates inputs and updates the user's password via Supabase Auth
   */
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

    if (passwordData.currentPassword === passwordData.newPassword) {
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

  /**
   * Handles the email change form submission
   * Verifies password and initiates the email change process
   */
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

  /**
   * Handles data export in JSON or CSV format
   * Fetches all user data and triggers a file download
   * @param {string} formatType - 'json' or 'csv'
   */
  const handleExportData = async (formatType) => {
    try {
      toast.info(`Preparing ${formatType.toUpperCase()} export...`, { duration: 3000 });

      const [profileRes, postsRes, commentsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('posts').select('*').eq('author_id', user.id),
        supabase.from('comments').select('*').eq('user_id', user.id)
      ]);

      if (formatType === 'json') {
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
        downloadFile(blob, `user-data-${format(new Date(), 'yyyy-MM-dd')}.json`);
        toast.success('JSON export complete!');
      } else {
        // CSV Export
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

        const combined = `=== PROFILE ===\n${profileCSV}\n\n=== POSTS ===\n${postsCSV}\n\n=== COMMENTS ===\n${commentsCSV}`;
        const blob = new Blob([combined], { type: 'text/csv' });
        downloadFile(blob, `user-data-${format(new Date(), 'yyyy-MM-dd')}.csv`);
        toast.success('CSV export complete!');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export data');
    }
  };

  /**
   * Helper to trigger browser download
   */
  const downloadFile = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Password Change Section */}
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

      {/* Email Change Section */}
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

      {/* Danger Zone Section */}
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
                  onClick={() => handleExportData('json')}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2 justify-center"
                >
                  <Download className="w-4 h-4" />
                  Export as JSON
                </button>

                {/* CSV Export */}
                <button
                  type="button"
                  onClick={() => handleExportData('csv')}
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

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.show}
        onClose={() => setConfirmDialog({ ...confirmDialog, show: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type="warning"
        confirmText="Yes, Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
