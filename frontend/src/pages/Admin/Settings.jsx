import { useState } from 'react';
import { User, Mail, Lock, Settings as SettingsIcon } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { RoleGate } from '../../components/Auth/ProtectedRoute';
import ProfileSettings from '../../components/Settings/ProfileSettings';
import AccountSettings from '../../components/Settings/AccountSettings';
import SecuritySettings from '../../components/Settings/SecuritySettings';
import SystemSettings from '../../components/Settings/SystemSettings';

/**
 * Settings Page
 * 
 * Main container for user settings. Manages tab navigation and renders
 * specific settings components based on the active tab.
 */
export default function Settings() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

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

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'profile' && (
            <ProfileSettings user={user} profile={profile} />
          )}

          {activeTab === 'account' && (
            <AccountSettings user={user} profile={profile} />
          )}

          {activeTab === 'security' && (
            <SecuritySettings user={user} />
          )}

          {activeTab === 'system' && (
            <RoleGate requiredRole="admin">
              <SystemSettings user={user} />
            </RoleGate>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
