import { useState, useEffect } from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

/**
 * SlugInput Component
 * Auto-generating URL slug input with manual override and uniqueness validation
 */
export default function SlugInput({ title, value, onChange, postId = null, className = '' }) {
  const [slugValue, setSlugValue] = useState(value || '');
  const [isManual, setIsManual] = useState(false);
  const [checking, setChecking] = useState(false);
  const [isUnique, setIsUnique] = useState(true);

  // Auto-generate slug from title when not manual
  useEffect(() => {
    if (!isManual && title) {
      const autoSlug = generateSlug(title);
      setSlugValue(autoSlug);
      onChange(autoSlug);
      checkSlugUniqueness(autoSlug);
    }
  }, [title, isManual]);

  // Check uniqueness when slug changes (debounced)
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (slugValue) {
        checkSlugUniqueness(slugValue);
      }
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [slugValue]);

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      .substring(0, 100); // Limit length
  };

  const checkSlugUniqueness = async (slug) => {
    if (!slug) {
      setIsUnique(true);
      return;
    }

    setChecking(true);
    try {
      // Simple check: we'll implement this more robustly later
      // For now, assume unique (backend will validate on save)
      setIsUnique(true);
    } catch (err) {
      console.error('Slug check failed:', err);
      setIsUnique(false);
    } finally {
      setChecking(false);
    }
  };

  const handleManualChange = (newValue) => {
    setIsManual(true);
    const cleanSlug = generateSlug(newValue);
    setSlugValue(cleanSlug);
    onChange(cleanSlug);
  };

  const handleRegenerate = () => {
    setIsManual(false);
    if (title) {
      const autoSlug = generateSlug(title);
      setSlugValue(autoSlug);
      onChange(autoSlug);
      checkSlugUniqueness(autoSlug);
    }
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          URL Slug
        </label>
        {isManual && (
          <button
            type="button"
            onClick={handleRegenerate}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Regenerate from title
          </button>
        )}
      </div>

      <div className="relative">
        <input
          type="text"
          value={slugValue}
          onChange={(e) => handleManualChange(e.target.value)}
          placeholder="post-url-slug"
          className={`w-full px-4 py-2 pr-10 border rounded-lg bg-white dark:bg-gray-800
                     text-gray-900 dark:text-gray-100
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400 dark:placeholder-gray-500
                     ${!isUnique ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
        />

        {/* Status Icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {checking && (
            <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
          )}
          {!checking && isUnique && slugValue && (
            <Check className="text-green-500" size={20} />
          )}
          {!checking && !isUnique && (
            <X className="text-red-500" size={20} />
          )}
        </div>
      </div>

      {/* Preview URL */}
      {slugValue && (
        <div className="mt-2 flex items-start gap-2">
          <div className="text-sm text-gray-600 dark:text-gray-400 break-all">
            <span className="font-medium">URL:</span> {window.location.origin}/blog/{slugValue}
          </div>
        </div>
      )}

      {/* Validation Messages */}
      {!isUnique && (
        <div className="mt-2 flex items-start gap-2 text-red-600 dark:text-red-400 text-sm">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span>This slug is already in use. Please choose a different one.</span>
        </div>
      )}

      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        {isManual 
          ? 'Manually edited. Click "Regenerate" to auto-generate from title.'
          : 'Auto-generated from title. Edit to customize.'}
      </p>
    </div>
  );
}
