import { useState } from 'react';
import { X, Mail, User, Shield, UserPlus } from 'lucide-react';
import { usersApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import Spinner from '../UI/Spinner';

const ROLES = [
  { value: 'viewer', label: 'Viewer', description: 'Can view content' },
  { value: 'author', label: 'Author', description: 'Can create and edit own posts' },
  { value: 'editor', label: 'Editor', description: 'Can manage all posts' },
  { value: 'admin', label: 'Admin', description: 'Full system access' },
];

/**
 * InviteUserModal Component
 * Modal dialog for inviting new users to the CMS
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSuccess - Success callback with created user data
 */
export default function InviteUserModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    role: 'viewer',
    fullName: '',
    username: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useToast();

  if (!isOpen) return null;

  // Validate email format
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Validate username format (alphanumeric and underscore only)
  const validateUsername = (username) => {
    if (!username) return true; // Optional field
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.username && !validateUsername(formData.username)) {
      newErrors.username = 'Username must be 3-20 characters (letters, numbers, underscores)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.warning('Please fix the errors in the form');
      return;
    }

    setSubmitting(true);

    try {
      const result = await usersApi.inviteUser({
        email: formData.email.trim(),
        role: formData.role,
        fullName: formData.fullName.trim(),
        username: formData.username.trim() || formData.email.split('@')[0],
      });

      toast.success(`Invitation sent to ${formData.email}`, {
        title: 'User Invited',
        duration: 6000,
      });

      // Reset form
      setFormData({
        email: '',
        role: 'viewer',
        fullName: '',
        username: '',
      });
      setErrors({});

      // Call success callback
      if (onSuccess) {
        onSuccess(result);
      }

      // Close modal
      onClose();
    } catch (error) {
      console.error('Invitation error:', error);
      
      // Handle specific errors
      if (error.message.includes('already exists')) {
        toast.error('A user with this email already exists', {
          title: 'Invitation Failed',
        });
        setErrors({ email: 'User already exists' });
      } else if (error.message.includes('Unauthorized')) {
        toast.error('You do not have permission to invite users', {
          title: 'Permission Denied',
        });
      } else if (error.message.includes('email')) {
        toast.error('Please configure email settings in Supabase', {
          title: 'Email Configuration Required',
          duration: 8000,
        });
      } else {
        toast.error(error.message || 'Failed to send invitation. Please try again.', {
          title: 'Invitation Failed',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-slideUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-accent p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Invite New User</h2>
                <p className="text-sm text-white/80 mt-1">Send an invitation via email</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={submitting}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={submitting}
                placeholder="user@example.com"
                className={`
                  w-full pl-10 pr-4 py-2.5 border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-primary
                  disabled:bg-gray-50 disabled:text-gray-500
                  ${errors.email ? 'border-red-500' : 'border-gray-300'}
                `}
                autoFocus
              />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Role Selection */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={submitting}
                className="
                  w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-primary
                  disabled:bg-gray-50 disabled:text-gray-500
                  appearance-none bg-no-repeat bg-right
                  cursor-pointer
                "
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '1.5em 1.5em',
                }}
              >
                {ROLES.map(role => (
                  <option key={role.value} value={role.value}>
                    {role.label} - {role.description}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Full Name (Optional) */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                disabled={submitting}
                placeholder="John Doe"
                className="
                  w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-primary
                  disabled:bg-gray-50 disabled:text-gray-500
                "
              />
            </div>
          </div>

          {/* Username (Optional) */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Username <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">@</span>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={submitting}
                placeholder="johndoe"
                className={`
                  w-full pl-8 pr-4 py-2.5 border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-primary
                  disabled:bg-gray-50 disabled:text-gray-500
                  ${errors.username ? 'border-red-500' : 'border-gray-300'}
                `}
              />
            </div>
            {errors.username && (
              <p className="mt-1.5 text-sm text-red-600">{errors.username}</p>
            )}
            <p className="mt-1.5 text-xs text-gray-500">
              If not provided, will default to email prefix
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="
                flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg
                hover:bg-gray-50 transition-colors font-medium
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="
                flex-1 px-4 py-2.5 bg-primary text-white rounded-lg
                hover:bg-primary-light transition-colors font-medium
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2
              "
            >
              {submitting ? (
                <>
                  <Spinner size="sm" color="border-white" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Send Invitation</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Info Notice */}
        <div className="px-6 pb-6">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> Invited users will receive an email with a magic link to access the CMS. 
              They can set up their profile after clicking the link.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
