import { useState, useEffect } from 'react';
import { Shield, Key } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import Spinner from '../UI/Spinner';

/**
 * SystemSettings Component
 * 
 * Handles system-wide configuration for administrators.
 * Currently manages the Admin Invite Code (Secret).
 * 
 * @param {Object} props
 * @param {Object} props.user - The current authenticated user object
 */
export default function SystemSettings({ user }) {
  const toast = useToast();
  const [adminSecret, setAdminSecret] = useState('');
  const [newAdminSecret, setNewAdminSecret] = useState('');
  const [savingSecret, setSavingSecret] = useState(false);

  useEffect(() => {
    loadAdminSecret();
  }, []);

  /**
   * Fetches the current admin secret from the database
   */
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

  /**
   * Updates the admin secret in the database
   */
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

  return (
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
  );
}
