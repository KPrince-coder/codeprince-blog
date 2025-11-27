import { useState, useEffect } from 'react';
import { categoriesApi } from '../../api/categories-tags';

/**
 * CategorySelector Component
 * Hierarchical category selector dropdown with parent/child support
 */
export default function CategorySelector({ value, onChange, className = '' }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoriesApi.getAll(true);
      setCategories(data);
    } catch (err) {
      setError('Failed to load categories');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryOption = (category, level = 0) => {
    const indent = '—'.repeat(level);
    const options = [
      <option key={category.id} value={category.id}>
        {indent} {category.name}
      </option>
    ];

    // Recursively render children
    if (category.children && category.children.length > 0) {
      category.children.forEach(child => {
        options.push(...renderCategoryOption(child, level + 1));
      });
    }

    return options;
  };

  if (loading) {
    return (
      <div className={`animate-pulse bg-gray-200 h-10 rounded ${className}`} />
    );
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Category
      </label>
      <select
        value={value || ''}
        onChange={(e) => {
          const id = e.target.value || null;
          // Helper to find category in nested tree
          const findCategory = (cats, targetId) => {
            for (const cat of cats) {
              if (cat.id === targetId) return cat;
              if (cat.children) {
                const found = findCategory(cat.children, targetId);
                if (found) return found;
              }
            }
            return null;
          };
          const category = id ? findCategory(categories, id) : null;
          onChange(id, category);
        }}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg 
                   bg-white text-gray-900
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={loading || error}
      >
        <option value="">-- Select Category --</option>
        {categories.map(category => renderCategoryOption(category))}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
