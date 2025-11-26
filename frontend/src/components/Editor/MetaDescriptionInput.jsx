import { useState } from 'react';

/**
 * MetaDescriptionInput Component
 * Input for meta descriptions with character counter and SEO guidance
 */
export default function MetaDescriptionInput({ value, onChange, focusKeyword, className = '' }) {
  const [charCount, setCharCount] = useState(value?.length || 0);
  const minChars = 120;
  const optimalMin = 150;
  const optimalMax = 160;
  const maxChars = 200;

  const handleChange = (e) => {
    const newValue = e.target.value;
    setCharCount(newValue.length);
    onChange(newValue);
  };

  const getCharCountColor = () => {
    if (charCount === 0) return 'text-gray-400';
    if (charCount < minChars) return 'text-red-600';
    if (charCount >= optimalMin && charCount <= optimalMax) return 'text-green-600';
    if (charCount > maxChars) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getMessage = () => {
    if (charCount === 0) return 'Add a meta description to improve click-through rates';
    if (charCount < minChars) return `Add ${minChars - charCount} more characters (minimum ${minChars})`;
    if (charCount >= optimalMin && charCount <= optimalMax) return '✓ Perfect length for SEO!';
    if (charCount > optimalMax && charCount <= maxChars) return `${charCount - optimalMax} characters over optimal`;
    if (charCount > maxChars) return `Too long! Remove ${ charCount - maxChars} characters`;
    return `Good, but aim for ${optimalMin}-${optimalMax} for best results`;
  };

  const containsKeyword = focusKeyword && value?.toLowerCase().includes(focusKeyword.toLowerCase());

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Meta Description
      </label>

      <textarea
        value={value || ''}
        onChange={handleChange}
        placeholder="Write a compelling description that summarizes your post in 150-160 characters..."
        rows={3}
        maxLength={maxChars}
        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg
                 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                 focus:ring-2 focus:ring-blue-500 focus:border-transparent
                 placeholder-gray-400 dark:placeholder-gray-500 resize-none"
      />

      {/* Character Counter & Guidance */}
      <div className="mt-2 flex items-center justify-between text-sm">
        <div className={getCharCountColor()}>
          {getMessage()}
        </div>
        <div className="text-gray-500 dark:text-gray-400">
          {charCount} / {maxChars}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-2 w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            charCount >= optimalMin && charCount <= optimalMax
              ? 'bg-green-500'
              : charCount > maxChars
              ? 'bg-red-500'
              : charCount >= minChars
              ? 'bg-yellow-500'
              : 'bg-red-400'
          }`}
          style={{ width: `${Math.min(100, (charCount / maxChars) * 100)}%` }}
        />
      </div>

      {/* Keyword Check */}
      {focusKeyword && (
        <div className="mt-3 flex items-center gap-2">
          {containsKeyword ? (
            <span className="text-sm text-green-600 dark:text-green-400">
              ✓ Contains focus keyword "{focusKeyword}"
            </span>
          ) : (
            <span className="text-sm text-yellow-600 dark:text-yellow-400">
              ⚠️ Consider including focus keyword "{focusKeyword}"
            </span>
          )}
        </div>
      )}

      {/* SEO Tips */}
      <details className="mt-3">
        <summary className="text-sm text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
          SEO Tips for Meta Descriptions
        </summary>
        <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400 pl-4">
          <li>• Keep it between {optimalMin}-{optimalMax} characters</li>
          <li>• Include your focus keyword naturally</li>
          <li>• Write a compelling call-to-action</li>
          <li>• Make it unique for each post</li>
          <li>• Match the content's actual topic</li>
        </ul>
      </details>
    </div>
  );
}
