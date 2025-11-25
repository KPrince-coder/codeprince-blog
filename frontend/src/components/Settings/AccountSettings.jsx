import { Mail, Calendar } from 'lucide-react';

/**
 * AccountSettings Component
 * 
 * Displays read-only account information such as:
 * - Email address (with redirect instruction for changes)
 * - User role (admin/author)
 * - Account creation date
 * 
 * @param {Object} props
 * @param {Object} props.user - The current authenticated user object
 * @param {Object} props.profile - The user's extended profile data from Supabase
 */
export default function AccountSettings({ user, profile }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 space-y-6">
      {/* Email Display Section */}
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

      {/* Role Display Section */}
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

      {/* Join Date Display Section */}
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
  );
}
