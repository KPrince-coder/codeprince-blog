import { useState } from 'react';
import { Calendar, Clock, Eye, EyeOff, Lock } from 'lucide-react';

/**
 * PublishingControls Component
 * Controls for post visibility, scheduling, and password protection
 */
export default function PublishingControls({ value, onChange, className = '' }) {
  const [showPasswordInput, setShowPasswordInput] = useState(value?.visibility === 'password');

  const handleVisibilityChange = (visibility) => {
    const newValue = {
      ...value,
      visibility,
      password: visibility === 'password' ? value?.password || '' : null
    };
    onChange(newValue);
    setShowPasswordInput(visibility === 'password');
  };

  const handleScheduleChange = (scheduledAt) => {
    onChange({
      ...value,
      scheduledAt: scheduledAt || null
    });
  };

  const handlePasswordChange = (password) => {
    onChange({
      ...value,
      password
    });
  };

  const handleToggle = (field) => {
    onChange({
      ...value,
      [field]: !value?.[field]
    });
  };

  // Get minimum datetime (now + 5 minutes)
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Publishing Settings
      </h3>

      {/* Visibility */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          <Eye size={16} className="inline mr-2" />
          Visibility
        </label>
        <div className="space-y-2">
          <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg
                           cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <input
              type="radio"
              name="visibility"
              value="public"
              checked={value?.visibility === 'public' || !value?.visibility}
              onChange={(e) => handleVisibilityChange(e.target.value)}
              className="mr-3 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="font-medium text-gray-900 dark:text-gray-100">Public</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Visible to everyone
              </div>
            </div>
          </label>

          <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg
                           cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <input
              type="radio"
              name="visibility"
              value="private"
              checked={value?.visibility === 'private'}
              onChange={(e) => handleVisibilityChange(e.target.value)}
              className="mr-3 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="font-medium text-gray-900 dark:text-gray-100">Private</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Only visible to you and administrators
              </div>
            </div>
          </label>

          <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg
                           cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <input
              type="radio"
              name="visibility"
              value="password"
              checked={value?.visibility === 'password'}
              onChange={(e) => handleVisibilityChange(e.target.value)}
              className="mr-3 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="font-medium text-gray-900 dark:text-gray-100">
                <Lock size={14} className="inline mr-1" />
                Password Protected
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Requires password to view
              </div>
            </div>
          </label>
        </div>

        {/* Password Input */}
        {showPasswordInput && (
          <div className="mt-3 pl-9">
            <input
              type="password"
              value={value?.password || ''}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder="Enter password (min 8 characters)"
              minLength={8}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={showPasswordInput}
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Minimum 8 characters required
            </p>
          </div>
        )}
      </div>

      {/* Schedule Publishing */}
      <div className="mb-6">
        <label className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            <Calendar size={16} className="inline mr-2" />
            Schedule Publishing
          </span>
          <button
            type="button"
            onClick={() => handleScheduleChange(null)}
            className={`text-sm ${value?.scheduledAt ? 'text-blue-600 hover:underline' : 'text-gray-400 cursor-not-allowed'}`}
            disabled={!value?.scheduledAt}
          >
            Clear
          </button>
        </label>

        <div className="relative">
          <input
            type="datetime-local"
            value={value?.scheduledAt || ''}
            onChange={(e) => handleScheduleChange(e.target.value)}
            min={getMinDateTime()}
            className="w-full px-4 py-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        </div>

        {value?.scheduledAt && (
          <p className="mt-2 text-sm text-blue-600 dark:text-blue-400">
            Will be published on {new Date(value.scheduledAt).toLocaleString()}
          </p>
        )}

        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Post will be automatically published at the scheduled time
        </p>
      </div>

      {/* Engagement Settings */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Engagement Options
        </h4>

        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Enable Comments
            </span>
            <input
              type="checkbox"
              checked={value?.enableComments ?? true}
              onChange={() => handleToggle('enableComments')}
              className="w-5 h-5 text-blue-600 bg-white dark:bg-gray-700 border-gray-300
                       dark:border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Enable Table of Contents
            </span>
            <input
              type="checkbox"
              checked={value?.enableToc ?? false}
              onChange={() => handleToggle('enableToc')}
              className="w-5 h-5 text-blue-600 bg-white dark:bg-gray-700 border-gray-300
                       dark:border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
          </label>
        </div>

        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          Table of Contents is auto-generated from H2 and H3 headings
        </p>
      </div>
    </div>
  );
}
