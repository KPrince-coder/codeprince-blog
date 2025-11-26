import SlugInput from '../SlugInput';

/**
 * ContentTab
 * Main content editing tab with title, slug, and markdown editor
 */
export default function ContentTab({ formData, setFormData }) {
  return (
    <div className="space-y-6">
      {/* Title Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Post Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter your post title..."
          className="w-full px-4 py-3 text-2xl font-bold border border-gray-300 dark:border-gray-600
                   rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400 dark:placeholder-gray-500"
          required
        />
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          50-60 characters optimal for SEO
        </p>
      </div>

      {/* Slug Input */}
      <SlugInput
        title={formData.title}
        value={formData.slug}
        onChange={(slug) => setFormData({ ...formData, slug })}
      />

      {/* Content Editor */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Content *
        </label>
        <textarea
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Write your post content in Markdown...

## Heading 2
### Heading 3

**Bold text**, *italic text*

- Bullet points
- More points

[Link text](https://example.com)
![Image alt](https://example.com/image.jpg)"
          rows={20}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg
                   bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400 dark:placeholder-gray-500 font-mono text-sm
                   resize-y"
          required
        />
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Supports Markdown formatting. Aim for 1000+ words for better SEO.
        </p>
      </div>

      {/* Excerpt (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Excerpt (Optional)
        </label>
        <textarea
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          placeholder="Brief summary of your post (auto-generated if left empty)..."
          rows={3}
          maxLength={500}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg
                   bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400 dark:placeholder-gray-500 resize-none"
        />
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {formData.excerpt?.length || 0} / 500 characters
        </p>
      </div>
    </div>
  );
}
