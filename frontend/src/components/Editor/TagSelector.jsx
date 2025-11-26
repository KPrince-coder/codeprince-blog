import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { tagsApi } from '../../../api/categories-tags';

/**
 * TagSelector Component
 * Multi-select tag input with autocomplete and tag creation
 */
export default function TagSelector({ value = [], onChange, maxTags = 10, className = '' }) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Fetch tag suggestions based on input
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (inputValue.length < 2) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      try {
        const data = await tagsApi.getAll(inputValue, 10);
        // Filter out already selected tags
        const filtered = data.filter(tag => !value.some(v => v.id === tag.id));
        setSuggestions(filtered);
        setShowDropdown(true);
      } catch (err) {
        console.error('Failed to fetch tags:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [inputValue, value]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleAddTag = async (tag) => {
    if (value.length >= maxTags) {
      alert(`Maximum ${maxTags} tags allowed`);
      return;
    }

    onChange([...value, tag]);
    setInputValue('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleCreateTag = async () => {
    if (!inputValue.trim()) return;

    if (value.length >= maxTags) {
      alert(`Maximum ${maxTags} tags allowed`);
      return;
    }

    try {
      const newTag = await tagsApi.create({
        name: inputValue.trim(),
        slug: generateSlug(inputValue.trim())
      });
      
      onChange([...value, newTag]);
      setInputValue('');
      setSuggestions([]);
      setShowDropdown(false);
    } catch (err) {
      console.error('Failed to create tag:', err);
      alert('Failed to create tag. It may already exist.');
    }
  };

  const handleRemoveTag = (tagId) => {
    onChange(value.filter(tag => tag.id !== tagId));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        handleAddTag(suggestions[0]);
      } else if (inputValue.trim()) {
        handleCreateTag();
      }
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      handleRemoveTag(value[value.length - 1].id);
    }
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Tags {value.length > 0 && `(${value.length}/${maxTags})`}
      </label>

      {/* Selected Tags */}
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map(tag => (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900
                     text-blue-800 dark:text-blue-200 rounded-full text-sm"
          >
            {tag.name}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag.id)}
              className="hover:text-blue-600 dark:hover:text-blue-300"
            >
              <X size={14} />
            </button>
          </span>
        ))}
      </div>

      {/* Input Field */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue.length >= 2 && setShowDropdown(true)}
          placeholder="Type to search or add tags..."
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                   bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400 dark:placeholder-gray-500"
          disabled={value.length >= maxTags}
        />

        {/* Dropdown Suggestions */}
        {showDropdown && (suggestions.length > 0 || inputValue.length >= 2) && (
          <div
            ref={dropdownRef}
            className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300
                     dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          >
            {loading && (
              <div className="px-4 py-2 text-gray-500 dark:text-gray-400">
                Searching...
              </div>
            )}

            {!loading && suggestions.length === 0 && inputValue.length >= 2 && (
              <button
                type="button"
                onClick={handleCreateTag}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700
                         text-blue-600 dark:text-blue-400 font-medium"
              >
                + Create "{inputValue}"
              </button>
            )}

            {!loading && suggestions.map(tag => (
              <button
                key={tag.id}
                type="button"
                onClick={() => handleAddTag(tag)}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700
                         text-gray-900 dark:text-gray-100"
              >
                {tag.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Press Enter to add a tag. Use 3-5 relevant tags for better SEO.
      </p>
    </div>
  );
}
